import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, HttpError } from '../../utils/asyncHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { Enquiry, ENQUIRY_STATUSES } from '../../models/index.js';

const router = Router();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};
  if (ENQUIRY_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q) {
    const re = new RegExp(escapeRe(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ name: re }, { phone: re }, { email: re }, { service: re }, { message: re }];
  }
  const [items, total, counts] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(filter),
    Enquiry.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1, counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const doc = await Enquiry.findById(req.params.id).lean();
  if (!doc) throw new HttpError(404, 'Enquiry not found');
  res.json(doc);
}));

const updateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  notes: z.string().trim().max(3000).optional(),
});

router.patch('/:id', validateBody(updateSchema), asyncHandler(async (req, res) => {
  const doc = await Enquiry.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!doc) throw new HttpError(404, 'Enquiry not found');
  res.json(doc);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const doc = await Enquiry.findByIdAndDelete(req.params.id);
  if (!doc) throw new HttpError(404, 'Enquiry not found');
  res.json({ ok: true });
}));

export default router;
