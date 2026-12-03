import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler, HttpError } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, passwordSchema } from '../utils/schemas.js';
import { User } from '../models/index.js';
import { AUTH_COOKIE, cookieOptions, requireAuth, requireAjaxHeader, signToken } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
});

router.use(requireAjaxHeader);

router.post('/login', loginLimiter, validateBody(loginSchema), asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  const ok = user && user.active && (await user.comparePassword(password));
  if (!ok) throw new HttpError(401, 'Incorrect email or password.');
  user.lastLoginAt = new Date();
  await user.save();
  res.cookie(AUTH_COOKIE, signToken(user), cookieOptions());
  res.json({ user: user.toSafeJSON() });
}));

router.post('/logout', (_req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(AUTH_COOKIE, opts);
  res.json({ ok: true });
});

// Returns { user: null } instead of 401 when signed out, so checking the session is not an error.
router.get('/me', (req, res) => {
  res.set('Cache-Control', 'no-store');
  requireAuth(req, res, (err) => res.json({ user: err ? null : req.user.toSafeJSON() }));
});

router.post('/change-password', requireAuth, validateBody(passwordSchema), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new HttpError(422, 'Current password is incorrect.', [{ path: 'currentPassword', message: 'Current password is incorrect' }]);
  }
  user.password = req.body.newPassword;
  await user.save();
  res.cookie(AUTH_COOKIE, signToken(user), cookieOptions());
  res.json({ message: 'Password updated.' });
}));

export default router;
