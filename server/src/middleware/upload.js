import multer from 'multer';
import { HttpError } from '../utils/asyncHandler.js';

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED.has(file.mimetype)) return cb(null, true);
    cb(new HttpError(400, `Unsupported file type: ${file.originalname}. Use JPG, PNG, WebP, AVIF or GIF.`));
  },
});
