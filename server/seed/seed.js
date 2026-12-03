/**
 * Seeds the database with the reference website's content and images.
 *   npm run seed            – seeds an empty database (refuses if content already exists)
 *   npm run seed -- --reset – replaces all website content (keeps users, enquiries & bookings)
 */
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Setting, Page, Service, Award, Testimonial, GayaPlace, Media, User } from '../src/models/index.js';
import { storeImage } from '../src/services/storage.js';
import { slugify } from '../src/utils/slugify.js';
import * as data from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(__dirname, 'assets');
const reset = process.argv.includes('--reset');

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif' };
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
  process.stdout.write('.');
  return media.url;
}

/** Recursively replaces "asset:file[|variant]" strings with uploaded URLs. */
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

async function ensureAdmin() {
  if (await User.exists({ role: 'admin' })) return;
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log('\n[seed] No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env and run `npm run create-admin`.');
    return;
  }
  await User.create({ name: ADMIN_NAME || 'Site Administrator', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`\n[seed] Admin account created for ${ADMIN_EMAIL}`);
}

async function main() {
  await connectDB();

  if (await Setting.exists({}) && !reset) {
    console.log('[seed] Content already exists. Run `npm run seed -- --reset` to replace website content.');
    await ensureAdmin();
    return;
  }
  if (reset) {
    await Promise.all([Setting, Page, Service, Award, Testimonial, GayaPlace, Media].map((M) => M.deleteMany({})));
    console.log('[seed] Cleared existing website content.');
  }

  process.stdout.write('[seed] Uploading images ');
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

  console.log(`\n[seed] Done: ${data.services.length} services, ${data.awards.length} awards, ${data.gayaPlaces.length} Gaya Ji places, ${uploaded.size} images.`);
  await ensureAdmin();
}

main()
  .catch((err) => {
    console.error('\n[seed] failed:', err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
