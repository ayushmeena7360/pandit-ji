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
  await Setting.create({ key: 'site', ...(await resolveAssets(data.settings)) });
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

  log(`[seed] Done: ${data.services.length} services, ${data.awards.length} awards, ${data.gayaPlaces.length} Gaya Ji places, ${uploaded.size} images.`);
}

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if no admin exists yet. */
export async function ensureAdmin({ log = console.log } = {}) {
  if (await User.exists({ role: 'admin' })) return false;
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    log('[seed] No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart or run `npm run create-admin`.');
    return false;
  }
  if (ADMIN_PASSWORD.length < 10) {
    log('[seed] ADMIN_PASSWORD must be at least 10 characters – admin not created.');
    return false;
  }
  await User.create({ name: ADMIN_NAME || 'Site Administrator', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  log(`[seed] Admin account created for ${ADMIN_EMAIL}`);
  return true;
}
