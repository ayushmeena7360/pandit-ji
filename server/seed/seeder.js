/**
 * Seeding logic shared by `npm run seed` and the first-start auto-seed (see src/index.js).
 * Loads the reference website's content and uploads its images to the configured storage.
 */
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Setting, Page, Service, Award, Testimonial, GayaPlace, Media, User } from '../src/models/index.js';
import { storeImage } from '../src/services/storage.js';
import { slugify } from '../src/utils/slugify.js';
import * as data from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(__dirname, 'assets');
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif' };

export const hasContent = async () => Boolean(await Setting.exists({}));

/** Seeds all website content. With `reset`, existing content (not users/enquiries/bookings) is replaced. */
export async function seedContent({ reset = false, log = console.log } = {}) {
  const uploaded = new Map();

  async function upload(file, variant = 'default') {
    const cacheKey = `${file}|${variant}`;
    if (uploaded.has(cacheKey)) return uploaded.get(cacheKey);
    const buffer = await fs.readFile(path.join(ASSETS, file));
    const folder = variant === 'default' ? 'site' : variant;
    const stored = await storeImage(
      { buffer, originalname: file, mimetype: MIME[path.extname(file).toLowerCase()] || 'image/jpeg' },
      { folder, variant },
    );
    const alt = path.parse(file).name.replace(/[-_]+/g, ' ').replace(/\d{3,4}x\d{3,4}$/, '').trim();
    const media = await Media.create({ ...stored, alt });
    uploaded.set(cacheKey, media.url);
    return media.url;
  }

  async function resolveAssets(value) {
    if (typeof value === 'string' && value.startsWith('asset:')) {
      const [file, variant] = value.slice(6).split('|');
      return upload(file, variant);
    }
    if (Array.isArray(value)) {
      const out = [];
      for (const v of value) out.push(await resolveAssets(v)); // eslint-disable-line no-await-in-loop
      return out;
    }
    if (value && typeof value === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(value)) out[k] = await resolveAssets(v); // eslint-disable-line no-await-in-loop
      return out;
    }
    return value;
  }

  if (reset) {
    await Promise.all([Setting, Page, Service, Award, Testimonial, GayaPlace, Media].map((M) => M.deleteMany({})));
    log('[seed] Cleared existing website content.');
  }

  log('[seed] Uploading images and creating content…');
  for (const [key, page] of Object.entries(data.pages)) {
    await Page.create({ key, ...(await resolveAssets(page)) }); // eslint-disable-line no-await-in-loop
  }
  let order = 1;
  for (const s of data.services) {
    await Service.create({ ...(await resolveAssets(s)), slug: slugify(s.title), order: order++ }); // eslint-disable-line no-await-in-loop
  }
  order = 1;
  for (const a of data.awards) await Award.create({ ...(await resolveAssets(a)), order: order++ }); // eslint-disable-line no-await-in-loop
  order = 1;
  for (const t of data.testimonials) await Testimonial.create({ ...t, order: order++ }); // eslint-disable-line no-await-in-loop
  order = 1;
  for (const p of data.gayaPlaces) {
    await GayaPlace.create({ ...(await resolveAssets(p)), slug: slugify(p.name), order: order++ }); // eslint-disable-line no-await-in-loop
  }
  for (const f of data.extraMedia) await upload(f); // eslint-disable-line no-await-in-loop
  // Settings are written last: their presence marks a completed seed.
  await Setting.create({ key: 'site', ...(await resolveAssets(data.settings)) });

  log(`[seed] Done: ${data.services.length} services, ${data.awards.length} awards, ${data.gayaPlaces.length} Gaya Ji places, ${uploaded.size} images.`);
}

/**
 * Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if no admin exists yet.
 * With ADMIN_RESET_PASSWORD=true, an existing account with ADMIN_EMAIL gets ADMIN_PASSWORD and the
 * admin role (account recovery on hosts without a shell). Remove that variable afterwards.
 */
export async function ensureAdmin({ log = console.log } = {}) {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || '').trim() || 'Site Administrator';
  const reset = process.env.ADMIN_RESET_PASSWORD === 'true';

  if (!reset && (await User.exists({ role: 'admin' }))) return false;
  if (!email || !password) {
    log('[admin] No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart.');
    return false;
  }
  if (password.length < 10) {
    log('[admin] ADMIN_PASSWORD must be at least 10 characters – admin account not created.');
    return false;
  }
  if (password !== password.trim()) log('[admin] Warning: ADMIN_PASSWORD starts or ends with a space; the space is part of the password.');

  const existing = await User.findOne({ email }).select('+password');
  if (existing) {
    if (!reset) return false;
    Object.assign(existing, { password, role: 'admin', active: true });
    await existing.save();
    log(`[admin] Password reset for ${email}. Remove ADMIN_RESET_PASSWORD now.`);
    return true;
  }
  await User.create({ name, email, password, role: 'admin' });
  log(`[admin] Admin account created for ${email}`);
  return true;
}
