import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { HttpError } from '../utils/asyncHandler.js';

export const AUTH_COOKIE = 'pj_admin';

export function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

/** Requires a valid admin session cookie (or Bearer token for API clients). */
export async function requireAuth(req, _res, next) {
  try {
    const header = req.get('authorization') || '';
    const token = req.cookies?.[AUTH_COOKIE] || (header.startsWith('Bearer ') ? header.slice(7) : null);
    if (!token) throw new HttpError(401, 'Please sign in to continue.');

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      throw new HttpError(401, 'Your session has expired. Please sign in again.');
    }

    const user = await User.findById(payload.sub);
    if (!user || !user.active) throw new HttpError(401, 'Account not found or disabled.');
    if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime() - 1000) {
      throw new HttpError(401, 'Password was changed. Please sign in again.');
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new HttpError(403, 'You do not have permission to perform this action.'));
  }
  next();
};

/**
 * CSRF defence for cookie-authenticated requests: state-changing admin calls
 * must carry a custom header, which browsers will not send cross-site without CORS approval.
 */
export function requireAjaxHeader(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('x-requested-with') !== 'XMLHttpRequest') {
    return next(new HttpError(403, 'Missing request header.'));
  }
  next();
}
