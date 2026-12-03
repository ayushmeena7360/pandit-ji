import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, HttpError } from '../../utils/asyncHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { Booking, BOOKING_STATUSES } from '../../models/index.js';

const router = Router();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};
  if (BOOKING_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q) {
    const re = new RegExp(escapeRe(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ name: re }, { phone: re }, { email: re }, { serviceTitle: re }, { reference: re }];
  }
  const [items, total, counts] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Booking.countDocuments(filter),
    Booking.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1, counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const doc = await Booking.findById(req.params.id).lean();
  if (!doc) throw new HttpError(404, 'Booking not found');
  res.json(doc);
}));

const updateSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  preferredTime: z.string().trim().max(40).optional(),
});

router.patch('/:id', validateBody(updateSchema), asyncHandler(async (req, res) => {
  const doc = await Booking.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Booking not found');
  const { status, preferredDate, preferredTime } = req.body;
  if (status && status !== doc.status) {
    doc.status = status;
    doc.statusChangedAt = new Date();
    doc.internalNotes.push({ text: `Status changed to ${status}.`, by: req.user.name });
  }
  if (preferredDate) doc.preferredDate = new Date(`${preferredDate}T00:00:00Z`);
  if (preferredTime !== undefined) doc.preferredTime = preferredTime;
  await doc.save();
  res.json(doc);
}));

router.post('/:id/notes', validateBody(z.object({ text: z.string().trim().min(1, 'Write a note').max(2000) })), asyncHandler(async (req, res) => {
  const doc = await Booking.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Booking not found');
  doc.internalNotes.push({ text: req.body.text, by: req.user.name });
  await doc.save();
  res.status(201).json(doc);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const doc = await Booking.findByIdAndDelete(req.params.id);
  if (!doc) throw new HttpError(404, 'Booking not found');
  res.json({ ok: true });
}));

export default router;
