import { Router } from 'express';
import { asyncHandler, HttpError } from '../../utils/asyncHandler.js';
import { imageUpload } from '../../middleware/upload.js';
import { Media } from '../../models/index.js';
import { storeImage, removeStoredImage, storageStatus } from '../../services/storage.js';
import { findUsage, replaceUrlEverywhere } from '../../services/mediaUsage.js';

const router = Router();
const VARIANTS = ['default', 'logo', 'favicon'];
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/status', (_req, res) => res.json(storageStatus()));

router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 48));
  const filter = {};
  if (req.query.q) {
    const re = new RegExp(escapeRe(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ originalName: re }, { alt: re }, { folder: re }];
  }
  if (req.query.folder) filter.folder = String(req.query.folder);
  const [items, total, folders] = await Promise.all([
    Media.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Media.countDocuments(filter),
    Media.distinct('folder'),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1, folders });
}));

router.post('/', imageUpload.array('files', 20), asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new HttpError(400, 'Choose at least one image to upload.');
  const folder = String(req.body.folder || 'general').slice(0, 40);
  const variant = VARIANTS.includes(req.body.variant) ? req.body.variant : 'default';
  const created = [];
  for (const file of req.files) {
    // eslint-disable-next-line no-await-in-loop
    const stored = await storeImage(file, { folder, variant });
    // eslint-disable-next-line no-await-in-loop
    created.push(await Media.create({ ...stored, alt: String(req.body.alt || '').slice(0, 200), uploadedBy: req.user._id }));
  }
  res.status(201).json(created);
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  const update = {};
  if (typeof req.body?.alt === 'string') update.alt = req.body.alt.trim().slice(0, 200);
  if (typeof req.body?.folder === 'string') update.folder = req.body.folder.trim().slice(0, 40) || 'general';
  const doc = await Media.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!doc) throw new HttpError(404, 'Image not found');
  res.json(doc);
}));

router.get('/:id/usage', asyncHandler(async (req, res) => {
  const doc = await Media.findById(req.params.id).lean();
  if (!doc) throw new HttpError(404, 'Image not found');
  res.json({ usage: await findUsage(doc.url) });
}));

// Replace the file behind an image; every page/section using it is updated automatically.
router.post('/:id/replace', imageUpload.single('file'), asyncHandler(async (req, res) => {
  const doc = await Media.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Image not found');
  if (!req.file) throw new HttpError(400, 'Choose an image to upload.');
  const variant = doc.mimetype === 'image/png' && doc.folder === 'favicon' ? 'favicon' : (doc.folder === 'logo' ? 'logo' : 'default');
  const stored = await storeImage(req.file, { folder: doc.folder, variant });
  const oldUrl = doc.url;
  const oldFile = { provider: doc.provider, key: doc.key };
  Object.assign(doc, stored, { uploadedBy: req.user._id });
  await doc.save();
  const updatedDocs = await replaceUrlEverywhere(oldUrl, doc.url);
  await removeStoredImage(oldFile);
  res.json({ media: doc, updatedDocs });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const doc = await Media.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Image not found');
  const usage = await findUsage(doc.url);
  if (usage.length && req.query.force !== '1') {
    throw new HttpError(409, 'This image is used on the website. Remove it from those sections first, or delete anyway.', usage.map((u) => ({ path: 'usage', message: u })));
  }
  await removeStoredImage(doc);
  await doc.deleteOne();
  res.json({ ok: true });
}));

export default router;
