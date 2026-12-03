import { Router } from 'express';
import { asyncHandler, HttpError } from '../../utils/asyncHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { uniqueSlug } from '../../utils/slugify.js';

/**
 * Builds standard list/get/create/update/delete/reorder routes for an orderable content model.
 * @param {import('mongoose').Model} Model
 * @param {import('zod').ZodObject} schema
 * @param {{ slugFrom?: string }} options
 */
export function crudRouter(Model, schema, { slugFrom } = {}) {
  const router = Router();

  async function withSlug(body, id) {
    if (!slugFrom) return body;
    const source = body.slug || body[slugFrom];
    return { ...body, slug: await uniqueSlug(Model, source, id) };
  }

  router.get('/', asyncHandler(async (_req, res) => {
    res.json(await Model.find().sort({ order: 1, createdAt: 1 }).lean());
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id).lean();
    if (!doc) throw new HttpError(404, 'Not found');
    res.json(doc);
  }));

  router.post('/', validateBody(schema), asyncHandler(async (req, res) => {
    const last = await Model.findOne().sort({ order: -1 }).select('order').lean();
    const body = await withSlug(req.body);
    if (!req.body.order) body.order = (last?.order ?? 0) + 1;
    res.status(201).json(await Model.create(body));
  }));

  router.put('/:id', validateBody(schema), asyncHandler(async (req, res) => {
    const body = await withSlug(req.body, req.params.id);
    const doc = await Model.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
    if (!doc) throw new HttpError(404, 'Not found');
    res.json(doc);
  }));

  // Partial update for quick toggles (active / published / showOnHome).
  router.patch('/:id', asyncHandler(async (req, res) => {
    const allowed = ['active', 'published', 'showOnHome'];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([k, v]) => allowed.includes(k) && typeof v === 'boolean'));
    if (!Object.keys(update).length) throw new HttpError(400, 'Nothing to update');
    const doc = await Model.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!doc) throw new HttpError(404, 'Not found');
    res.json(doc);
  }));

  router.delete('/:id', asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    res.json({ ok: true });
  }));

  // Body: { ids: [id1, id2, ...] } in the desired display order.
  router.post('/reorder', asyncHandler(async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    if (!ids.length) throw new HttpError(400, 'ids required');
    await Model.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { order: i + 1 } } })));
    res.json({ ok: true });
  }));

  return router;
}
