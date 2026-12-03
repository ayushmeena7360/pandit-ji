import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { HttpError } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

const cloudinaryReady = Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);
if (cloudinaryReady) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export function activeDriver() {
  return env.storageDriver === 'cloudinary' ? 'cloudinary' : 'local';
}

export function storageStatus() {
  return {
    driver: activeDriver(),
    cloudinaryConfigured: cloudinaryReady,
    ok: activeDriver() === 'local' || cloudinaryReady,
  };
}

/**
 * Optimises an uploaded image: auto-rotates, limits dimensions and re-encodes
 * to WebP (favicons are kept as square PNG for maximum browser support).
 */
export async function optimiseImage(buffer, { variant = 'default', mimetype } = {}) {
  if (mimetype === 'image/gif') {
    const meta = await sharp(buffer).metadata();
    return { buffer, ext: 'gif', mimetype: 'image/gif', width: meta.width, height: meta.pageHeight || meta.height };
  }
  if (variant === 'favicon') {
    const out = await sharp(buffer).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
    return { buffer: out.data, ext: 'png', mimetype: 'image/png', width: out.info.width, height: out.info.height };
  }
  const maxDim = variant === 'logo' ? 800 : 2000;
  const out = await sharp(buffer, { failOn: 'error' })
    .rotate()
    .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer({ resolveWithObject: true });
  return { buffer: out.data, ext: 'webp', mimetype: 'image/webp', width: out.info.width, height: out.info.height };
}

function baseName(originalName) {
  const stem = path.parse(originalName || 'image').name;
  return `${slugify(stem).slice(0, 50) || 'image'}-${crypto.randomBytes(4).toString('hex')}`;
}

async function saveLocal(img, originalName, folder) {
  const d = new Date();
  const rel = path.posix.join(slugify(folder) || 'general', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, `${baseName(originalName)}.${img.ext}`);
  const abs = path.join(UPLOAD_DIR, rel);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, img.buffer);
  return { provider: 'local', key: rel, url: `/uploads/${rel}` };
}

function saveCloudinary(img, originalName, folder) {
  if (!cloudinaryReady) {
    throw new HttpError(500, 'Cloudinary is selected as STORAGE_DRIVER but its credentials are not configured.');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.cloudinary.folder}/${slugify(folder) || 'general'}`,
        public_id: baseName(originalName),
        resource_type: 'image',
        overwrite: false,
      },
      (err, result) => {
        if (err) return reject(new HttpError(502, `Image upload failed: ${err.message}`));
        // f_auto,q_auto lets Cloudinary serve the best format/quality per browser.
        const url = result.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
        resolve({ provider: 'cloudinary', key: result.public_id, url });
      },
    );
    stream.end(img.buffer);
  });
}

/** Optimises and stores a single uploaded file. Returns the data for a Media document. */
export async function storeImage(file, { folder = 'general', variant } = {}) {
  let img;
  try {
    img = await optimiseImage(file.buffer, { variant, mimetype: file.mimetype });
  } catch {
    throw new HttpError(400, `Could not read image "${file.originalname}". The file may be corrupted.`);
  }
  const saved = activeDriver() === 'cloudinary'
    ? await saveCloudinary(img, file.originalname, folder)
    : await saveLocal(img, file.originalname, folder);
  return {
    ...saved,
    originalName: file.originalname,
    mimetype: img.mimetype,
    size: img.buffer.length,
    width: img.width,
    height: img.height,
    folder,
  };
}

/** Removes the stored file for a Media document. Never throws. */
export async function removeStoredImage(media) {
  try {
    if (media.provider === 'cloudinary') {
      if (cloudinaryReady) await cloudinary.uploader.destroy(media.key, { resource_type: 'image' });
    } else {
      const abs = path.join(UPLOAD_DIR, media.key);
      if (abs.startsWith(UPLOAD_DIR)) await fs.rm(abs, { force: true });
    }
  } catch (err) {
    console.warn('[storage] could not remove file', media.key, err.message);
  }
}
