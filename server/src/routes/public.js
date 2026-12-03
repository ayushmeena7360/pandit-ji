import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler, HttpError } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';
import { enquirySchema, bookingSchema } from '../utils/schemas.js';
import { Setting, Page, PAGE_KEYS, Service, Award, Testimonial, GayaPlace, Enquiry, Booking } from '../models/index.js';
import { toWhatsAppNumber } from '../utils/whatsapp.js';

const router = Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many submissions from this device. Please try again in a little while or call us directly.' },
});

// Content changes are reflected immediately, so only allow brief caching.
router.use((req, res, next) => {
  if (req.method === 'GET') res.set('Cache-Control', 'public, max-age=30');
  next();
});

export function publicSettings(doc) {
  const s = doc.toObject();
  return {
    siteName: s.siteName,
    tagline: s.tagline,
    logo: s.logo,
    favicon: s.favicon,
    contact: { ...s.contact, whatsappNumber: toWhatsAppNumber(s.contact?.whatsapp || s.contact?.phone) },
    social: s.social,
    footer: s.footer,
    cta: s.cta,
    seo: s.seo,
  };
}

router.get('/site', asyncHandler(async (_req, res) => {
  const [settings, services] = await Promise.all([
    Setting.getSite(),
    Service.find({ active: true }).sort({ order: 1, createdAt: 1 }).select('title slug').lean(),
  ]);
  res.json({ settings: publicSettings(settings), services });
}));

router.get('/pages/:key', asyncHandler(async (req, res) => {
  if (!PAGE_KEYS.includes(req.params.key)) throw new HttpError(404, 'Page not found');
  const page = await Page.findOne({ key: req.params.key }).lean();
  res.json(page || { key: req.params.key, title: '', content: {}, seo: {} });
}));

router.get('/services', asyncHandler(async (req, res) => {
  const filter = { active: true };
  if (req.query.home === '1') filter.showOnHome = true;
  res.json(await Service.find(filter).sort({ order: 1, createdAt: 1 }).lean());
}));

router.get('/services/:slug', asyncHandler(async (req, res) => {
  const service = await Service.findOne({ slug: req.params.slug, active: true }).lean();
  if (!service) throw new HttpError(404, 'Service not found');
  const related = await Service.find({ active: true, _id: { $ne: service._id } }).sort({ order: 1 }).limit(3).select('title slug shortDescription image').lean();
  res.json({ service, related });
}));

router.get('/awards', asyncHandler(async (_req, res) => {
  res.json(await Award.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean());
}));

router.get('/testimonials', asyncHandler(async (_req, res) => {
  res.json(await Testimonial.find({ published: true }).sort({ order: 1, createdAt: -1 }).select('name location content').lean());
}));

router.get('/gaya-places', asyncHandler(async (_req, res) => {
  res.json(await GayaPlace.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean());
}));

router.post('/enquiries', formLimiter, validateBody(enquirySchema), asyncHandler(async (req, res) => {
  const { website, ...data } = req.body;
  const enquiry = await Enquiry.create(data);
  res.status(201).json({ message: 'Thank you. Your enquiry has been received – we will contact you shortly.', id: enquiry._id });
}));

router.post('/bookings', formLimiter, validateBody(bookingSchema), asyncHandler(async (req, res) => {
  const { website, service: serviceId, people, preferredDate, ...data } = req.body;
  const service = await Service.findOne({ _id: serviceId, active: true });
  if (!service) throw new HttpError(422, 'Please choose a service', [{ path: 'service', message: 'Please choose a service' }]);
  const booking = await Booking.create({
    ...data,
    preferredDate: new Date(`${preferredDate}T00:00:00Z`),
    people: people === '' || people === undefined ? undefined : people,
    service: service._id,
    serviceTitle: service.title,
  });
  res.status(201).json({
    message: 'Your booking request has been received. It is not confirmed yet – our team will call or WhatsApp you to confirm the date and time.',
    reference: booking.reference,
  });
}));

export default router;
