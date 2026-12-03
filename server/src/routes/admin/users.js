import { Router } from 'express';
import { asyncHandler, HttpError } from '../../utils/asyncHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { userCreateSchema, userUpdateSchema } from '../../utils/schemas.js';
import { User } from '../../models/index.js';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.json(users.map((u) => u.toSafeJSON()));
}));

router.post('/', validateBody(userCreateSchema), asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json(user.toSafeJSON());
}));

async function ensureAnotherAdmin(excludeId) {
  const admins = await User.countDocuments({ role: 'admin', active: true, _id: { $ne: excludeId } });
  if (!admins) throw new HttpError(400, 'At least one active admin account is required.');
}

router.put('/:id', validateBody(userUpdateSchema), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+password');
  if (!user) throw new HttpError(404, 'User not found');
  const demoting = (req.body.role && req.body.role !== 'admin') || req.body.active === false;
  if (user.role === 'admin' && demoting) await ensureAnotherAdmin(user._id);
  Object.assign(user, req.body);
  await user.save();
  res.json(user.toSafeJSON());
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw new HttpError(400, 'You cannot delete your own account.');
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  if (user.role === 'admin') await ensureAnotherAdmin(user._id);
  await user.deleteOne();
  res.json({ ok: true });
}));

export default router;
