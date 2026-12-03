/**
 * End-to-end API tests. Runs the real Express app against a throwaway MongoDB database.
 *   npm test            (requires MongoDB; uses MONGODB_TEST_URI or <MONGODB_URI>_test)
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { env } from '../src/config/env.js';
import { createApp } from '../src/app.js';
import { User, Setting, Page, Service } from '../src/models/index.js';

const TEST_URI = process.env.MONGODB_TEST_URI || env.mongoUri.replace(/\/([^/?]+)(\?|$)/, '/$1_test$2');
const ADMIN = { email: 'admin@example.test', password: 'Correct-Horse-42' };
const EDITOR = { email: 'editor@example.test', password: 'Editor-Pass-42' };

let server;
let base;
const jars = { admin: '', editor: '' };

async function call(method, path, { body, as, form, headers = {} } = {}) {
  const h = { 'X-Requested-With': 'XMLHttpRequest', ...headers };
  if (as && jars[as]) h.Cookie = jars[as];
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { h['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch(base + path, { method, headers: h, body: payload });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, body: json, headers: res.headers };
}

async function login(who, creds) {
  const res = await call('POST', '/api/auth/login', { body: creds });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  jars[who] = res.headers.get('set-cookie').split(';')[0];
}

async function pngBlob(color = { r: 200, g: 100, b: 30 }) {
  const buf = await sharp({ create: { width: 64, height: 48, channels: 3, background: color } }).png().toBuffer();
  return new Blob([buf], { type: 'image/png' });
}

const tomorrow = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);

before(async () => {
  await mongoose.connect(TEST_URI);
  await mongoose.connection.dropDatabase();
  await User.create({ name: 'Admin', ...ADMIN, role: 'admin' });
  await User.create({ name: 'Editor', ...EDITOR, role: 'editor' });
  await Setting.create({ key: 'site', siteName: 'Test Site', contact: { phone: '9576015726', whatsapp: '9576015726' } });
  await Page.create({ key: 'home', title: 'Home', content: { hero: { heading: 'Original heading' } } });
  await Service.create({ title: 'Pind Daan Ritual', slug: 'pind-daan-ritual', active: true, order: 1 });
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('public API', () => {
  test('site settings expose a normalised WhatsApp number', async () => {
    const res = await call('GET', '/api/site');
    assert.equal(res.status, 200);
    assert.equal(res.body.settings.contact.whatsappNumber, '919576015726');
    assert.equal(res.body.services.length, 1);
  });

  test('enquiry validation rejects bad input with field errors', async () => {
    const res = await call('POST', '/api/enquiries', { body: { name: 'A', phone: '123' } });
    assert.equal(res.status, 422);
    assert.ok(res.body.details.some((d) => d.path === 'phone'));
  });

  test('honeypot submissions are rejected', async () => {
    const res = await call('POST', '/api/enquiries', { body: { name: 'Bot', phone: '9876543210', website: 'spam' } });
    assert.equal(res.status, 422);
  });

  test('valid enquiry is stored', async () => {
    const res = await call('POST', '/api/enquiries', { body: { name: 'Ramesh', phone: '+91 98765 43210', email: 'r@example.com', service: 'Pind Daan Ritual', message: 'Need Pind Daan next month' } });
    assert.equal(res.status, 201);
  });

  test('booking requires a valid service and a future date', async () => {
    const svc = await Service.findOne();
    const past = await call('POST', '/api/bookings', { body: { name: 'Sita', phone: '9876543210', service: String(svc._id), preferredDate: '2000-01-01' } });
    assert.equal(past.status, 422);
    const bad = await call('POST', '/api/bookings', { body: { name: 'Sita', phone: '9876543210', service: '0123456789abcdef01234567', preferredDate: tomorrow() } });
    assert.equal(bad.status, 422);
  });

  test('valid booking is stored as pending with a reference', async () => {
    const svc = await Service.findOne();
    const res = await call('POST', '/api/bookings', { body: { name: 'Sita Devi', phone: '9876543210', service: String(svc._id), preferredDate: tomorrow(), preferredTime: '07:30', people: '4', requirements: 'Gotra: Kashyap' } });
    assert.equal(res.status, 201);
    assert.match(res.body.reference, /^PJ-\d{6}-[A-Z0-9]{4}$/);
    assert.match(res.body.message, /not confirmed/i);
  });

  test('sitemap and robots are served', async () => {
    const sm = await call('GET', '/sitemap.xml');
    assert.equal(sm.status, 200);
    assert.match(sm.body, /\/services\/pind-daan-ritual/);
    const rb = await call('GET', '/robots.txt');
    assert.match(rb.body, /Disallow: \/admin/);
  });
});

describe('authentication & authorisation', () => {
  test('admin API requires a session', async () => {
    const res = await call('GET', '/api/admin/stats');
    assert.equal(res.status, 401);
    const me = await call('GET', '/api/auth/me');
    assert.equal(me.status, 200);
    assert.equal(me.body.user, null);
  });

  test('wrong password is rejected', async () => {
    const res = await call('POST', '/api/auth/login', { body: { email: ADMIN.email, password: 'nope-nope-nope' } });
    assert.equal(res.status, 401);
  });

  test('login sets an httpOnly cookie and /me returns the user', async () => {
    const res = await call('POST', '/api/auth/login', { body: ADMIN });
    assert.equal(res.status, 200);
    const cookie = res.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Strict/i);
    await login('admin', ADMIN);
    await login('editor', EDITOR);
    const me = await call('GET', '/api/auth/me', { as: 'admin' });
    assert.equal(me.body.user.email, ADMIN.email);
    assert.equal(me.body.user.password, undefined);
  });

  test('state-changing admin requests without the CSRF header are refused', async () => {
    const res = await fetch(`${base}/api/admin/awards`, { method: 'POST', headers: { Cookie: jars.admin, 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'X' }) });
    assert.equal(res.status, 403);
  });

  test('editors cannot change settings or manage users', async () => {
    const s = await call('PUT', '/api/admin/settings', { as: 'editor', body: {} });
    assert.equal(s.status, 403);
    const u = await call('GET', '/api/admin/users', { as: 'editor' });
    assert.equal(u.status, 403);
  });
});

describe('content management', () => {
  test('services CRUD, slug generation, toggles and reorder', async () => {
    const created = await call('POST', '/api/admin/services', { as: 'admin', body: { title: 'Griha Pravesh Puja', shortDescription: 'Housewarming', highlights: ['Vastu puja', ''] } });
    assert.equal(created.status, 201);
    assert.equal(created.body.slug, 'griha-pravesh-puja');
    assert.deepEqual(created.body.highlights, ['Vastu puja']);

    const dupe = await call('POST', '/api/admin/services', { as: 'admin', body: { title: 'Griha Pravesh Puja' } });
    assert.equal(dupe.body.slug, 'griha-pravesh-puja-2');

    const upd = await call('PUT', `/api/admin/services/${created.body._id}`, { as: 'editor', body: { ...created.body, title: 'Griha Pravesh', slug: '' } });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.slug, 'griha-pravesh');

    const pub = await call('GET', '/api/services/griha-pravesh');
    assert.equal(pub.status, 200);

    await call('PATCH', `/api/admin/services/${created.body._id}`, { as: 'admin', body: { active: false } });
    assert.equal((await call('GET', '/api/services/griha-pravesh')).status, 404, 'hidden service must not be public');

    const list = (await call('GET', '/api/admin/services', { as: 'admin' })).body;
    const ids = list.map((s) => s._id).reverse();
    assert.equal((await call('POST', '/api/admin/services/reorder', { as: 'admin', body: { ids } })).status, 200);
    const after = (await call('GET', '/api/admin/services', { as: 'admin' })).body;
    assert.deepEqual(after.map((s) => s._id), ids);

    assert.equal((await call('DELETE', `/api/admin/services/${dupe.body._id}`, { as: 'admin' })).status, 200);
  });

  test('awards, testimonials and Gaya places CRUD', async () => {
    const a = await call('POST', '/api/admin/awards', { as: 'admin', body: { title: 'Jyotish Ratna', year: '2024' } });
    assert.equal(a.status, 201);
    assert.equal((await call('GET', '/api/awards')).body.length, 1);
    assert.equal((await call('DELETE', `/api/admin/awards/${a.body._id}`, { as: 'admin' })).status, 200);

    const t = await call('POST', '/api/admin/testimonials', { as: 'admin', body: { name: 'Seema Sharma', content: 'Wonderful ritual.', published: false } });
    assert.equal(t.status, 201);
    assert.equal((await call('GET', '/api/testimonials')).body.length, 0, 'unpublished testimonial is hidden');
    await call('PATCH', `/api/admin/testimonials/${t.body._id}`, { as: 'admin', body: { published: true } });
    assert.equal((await call('GET', '/api/testimonials')).body.length, 1);

    const p = await call('POST', '/api/admin/gaya-places', { as: 'admin', body: { name: 'Vishnupad Temple', facts: [{ label: 'Significance', text: 'Pind Daan' }, { label: '', text: '' }] } });
    assert.equal(p.status, 201);
    assert.equal(p.body.slug, 'vishnupad-temple');
    assert.equal(p.body.facts.length, 1);
  });

  test('page edits are reflected on the public API', async () => {
    const page = (await call('GET', '/api/admin/pages/home', { as: 'admin' })).body;
    const res = await call('PUT', '/api/admin/pages/home', { as: 'editor', body: { title: 'Home', content: { ...page.content, hero: { heading: 'Updated heading' } }, seo: { title: 'SEO title', description: '', image: '' } } });
    assert.equal(res.status, 200);
    const pub = await call('GET', '/api/pages/home');
    assert.equal(pub.body.content.hero.heading, 'Updated heading');
    assert.equal((await call('GET', '/api/pages/unknown')).status, 404);
  });

  test('settings update is validated and public', async () => {
    const current = (await call('GET', '/api/admin/settings', { as: 'admin' })).body;
    const { _id, key, __v, createdAt, updatedAt, ...rest } = current;
    const bad = await call('PUT', '/api/admin/settings', { as: 'admin', body: { ...rest, social: { ...rest.social, facebook: 'not a url' } } });
    assert.equal(bad.status, 422);
    const ok = await call('PUT', '/api/admin/settings', { as: 'admin', body: { ...rest, contact: { ...rest.contact, whatsapp: '9000000000' } } });
    assert.equal(ok.status, 200);
    assert.equal((await call('GET', '/api/site')).body.settings.contact.whatsappNumber, '919000000000');
  });
});

describe('media library', () => {
  let media;

  test('upload optimises images to WebP', async () => {
    const form = new FormData();
    form.append('files', await pngBlob(), 'Test Image.png');
    form.append('folder', 'tests');
    const res = await call('POST', '/api/admin/media', { as: 'admin', form });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    [media] = res.body;
    assert.equal(media.mimetype, 'image/webp');
    const img = await fetch(base + media.url);
    assert.equal(img.status, 200);
    assert.equal(img.headers.get('content-type'), 'image/webp');
  });

  test('non-image uploads are rejected', async () => {
    const form = new FormData();
    form.append('files', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');
    const res = await call('POST', '/api/admin/media', { as: 'admin', form });
    assert.equal(res.status, 400);
  });

  test('replacing an image updates every reference', async () => {
    const svc = await Service.findOne({ slug: 'pind-daan-ritual' });
    await call('PUT', `/api/admin/services/${svc._id}`, { as: 'admin', body: { title: svc.title, slug: svc.slug, image: media.url } });
    const usage = await call('GET', `/api/admin/media/${media._id}/usage`, { as: 'admin' });
    assert.deepEqual(usage.body.usage, ['Service: Pind Daan Ritual']);

    const form = new FormData();
    form.append('file', await pngBlob({ r: 10, g: 120, b: 60 }), 'replacement.png');
    const res = await call('POST', `/api/admin/media/${media._id}/replace`, { as: 'admin', form });
    assert.equal(res.status, 200);
    assert.notEqual(res.body.media.url, media.url);
    assert.equal(res.body.updatedDocs, 1);
    assert.equal((await fetch(base + media.url)).status, 404, 'old file removed');
    const pub = await call('GET', '/api/services/pind-daan-ritual');
    assert.equal(pub.body.service.image, res.body.media.url);
    media = res.body.media;
  });

  test('deleting an image in use requires confirmation', async () => {
    const blocked = await call('DELETE', `/api/admin/media/${media._id}`, { as: 'admin' });
    assert.equal(blocked.status, 409);
    const forced = await call('DELETE', `/api/admin/media/${media._id}?force=1`, { as: 'admin' });
    assert.equal(forced.status, 200);
    assert.equal((await fetch(base + media.url)).status, 404);
  });
});

describe('enquiries & bookings management', () => {
  test('enquiry list, status update and delete', async () => {
    const list = await call('GET', '/api/admin/enquiries?status=new', { as: 'editor' });
    assert.equal(list.body.total, 1);
    const id = list.body.items[0]._id;
    const upd = await call('PATCH', `/api/admin/enquiries/${id}`, { as: 'editor', body: { status: 'in_progress', notes: 'Called back' } });
    assert.equal(upd.body.status, 'in_progress');
    const invalid = await call('PATCH', `/api/admin/enquiries/${id}`, { as: 'editor', body: { status: 'archived' } });
    assert.equal(invalid.status, 422);
    const search = await call('GET', '/api/admin/enquiries?q=ramesh', { as: 'admin' });
    assert.equal(search.body.total, 1);
    assert.equal((await call('DELETE', `/api/admin/enquiries/${id}`, { as: 'admin' })).status, 200);
  });

  test('booking confirm, notes, reschedule and stats', async () => {
    const list = await call('GET', '/api/admin/bookings', { as: 'admin' });
    const b = list.body.items[0];
    assert.equal(b.status, 'pending');
    const confirmed = await call('PATCH', `/api/admin/bookings/${b._id}`, { as: 'admin', body: { status: 'confirmed' } });
    assert.equal(confirmed.body.status, 'confirmed');
    assert.match(confirmed.body.internalNotes.at(-1).text, /confirmed/);
    const noted = await call('POST', `/api/admin/bookings/${b._id}/notes`, { as: 'admin', body: { text: 'Bring samagri' } });
    assert.equal(noted.body.internalNotes.at(-1).text, 'Bring samagri');
    const moved = await call('PATCH', `/api/admin/bookings/${b._id}`, { as: 'admin', body: { preferredDate: tomorrow(), preferredTime: '09:00' } });
    assert.equal(moved.body.preferredTime, '09:00');
    const stats = await call('GET', '/api/admin/stats', { as: 'admin' });
    assert.equal(stats.body.bookings.confirmed, 1);
    assert.equal(stats.body.upcoming.length, 1);
  });
});

describe('users', () => {
  test('admin can create, update and delete users; last admin is protected', async () => {
    const weak = await call('POST', '/api/admin/users', { as: 'admin', body: { name: 'New', email: 'new@example.test', password: 'short' } });
    assert.equal(weak.status, 422);
    const created = await call('POST', '/api/admin/users', { as: 'admin', body: { name: 'New', email: 'new@example.test', password: 'Long-enough-pass' } });
    assert.equal(created.status, 201);
    assert.equal(created.body.role, 'editor');
    const me = (await call('GET', '/api/auth/me', { as: 'admin' })).body.user;
    const demote = await call('PUT', `/api/admin/users/${me.id}`, { as: 'admin', body: { role: 'editor' } });
    assert.equal(demote.status, 400, 'cannot remove the last admin');
    assert.equal((await call('DELETE', `/api/admin/users/${created.body.id}`, { as: 'admin' })).status, 200);
  });

  test('changing password invalidates the old one', async () => {
    const res = await call('POST', '/api/auth/change-password', { as: 'editor', body: { currentPassword: EDITOR.password, newPassword: 'Brand-New-Pass-1' } });
    assert.equal(res.status, 200);
    const old = await call('POST', '/api/auth/login', { body: EDITOR });
    assert.equal(old.status, 401);
    const fresh = await call('POST', '/api/auth/login', { body: { email: EDITOR.email, password: 'Brand-New-Pass-1' } });
    assert.equal(fresh.status, 200);
  });

  test('logout clears the cookie', async () => {
    const res = await call('POST', '/api/auth/logout', { as: 'admin' });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('set-cookie'), /pj_admin=;/);
  });
});
