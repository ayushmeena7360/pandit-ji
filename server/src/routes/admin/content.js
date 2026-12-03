import { Router } from 'express';
import { asyncHandler, HttpError } from '../../utils/asyncHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { requireRole } from '../../middleware/auth.js';
import { pageSchema, settingsSchema } from '../../utils/schemas.js';
import { Page, PAGE_KEYS, Setting } from '../../models/index.js';

const router = Router();

router.get('/pages', asyncHandler(async (_req, res) => {
  const pages = await Page.find().select('key title updatedAt').lean();
  res.json(PAGE_KEYS.map((key) => pages.find((p) => p.key === key) || { key, title: '', updatedAt: null }));
}));

router.get('/pages/:key', asyncHandler(async (req, res) => {
  if (!PAGE_KEYS.includes(req.params.key)) throw new HttpError(404, 'Page not found');
  const page = await Page.findOne({ key: req.params.key }).lean();
  res.json(page || { key: req.params.key, title: '', content: {}, seo: { title: '', description: '', image: '' } });
}));

router.put('/pages/:key', validateBody(pageSchema), asyncHandler(async (req, res) => {
  if (!PAGE_KEYS.includes(req.params.key)) throw new HttpError(404, 'Page not found');
  const page = await Page.findOneAndUpdate(
    { key: req.params.key },
    { $set: { title: req.body.title, content: req.body.content, seo: req.body.seo } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  res.json(page);
}));

router.get('/settings', asyncHandler(async (_req, res) => {
  res.json(await Setting.getSite());
}));

router.put('/settings', requireRole('admin'), validateBody(settingsSchema), asyncHandler(async (req, res) => {
  const doc = await Setting.findOneAndUpdate({ key: 'site' }, { $set: req.body }, { new: true, upsert: true });
  res.json(doc);
}));

export default router;
