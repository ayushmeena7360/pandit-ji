import { Router } from 'express';
import { requireAuth, requireAjaxHeader, requireRole } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Service, Award, Testimonial, GayaPlace, Enquiry, Booking, Media, Page } from '../../models/index.js';
import { serviceSchema, awardSchema, testimonialSchema, gayaPlaceSchema } from '../../utils/schemas.js';
import { crudRouter } from './crud.js';
import enquiries from './enquiries.js';
import bookings from './bookings.js';
import media from './media.js';
import content from './content.js';
import users from './users.js';

const router = Router();

router.use(requireAuth, requireAjaxHeader, (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/stats', asyncHandler(async (_req, res) => {
  const [
    enquiriesTotal, enquiriesNew, enquiriesOpen, bookingsTotal, bookingsPending, bookingsConfirmed, bookingsCompleted,
    servicesTotal, servicesActive, awards, testimonials, testimonialsPublished, places, mediaCount, pages,
    recentEnquiries, recentBookings, upcoming,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'new' }),
    Enquiry.countDocuments({ status: { $in: ['new', 'contacted', 'in_progress'] } }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'completed' }),
    Service.countDocuments(),
    Service.countDocuments({ active: true }),
    Award.countDocuments(),
    Testimonial.countDocuments(),
    Testimonial.countDocuments({ published: true }),
    GayaPlace.countDocuments(),
    Media.countDocuments(),
    Page.find().select('key updatedAt').lean(),
    Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
    Booking.find().sort({ createdAt: -1 }).limit(6).lean(),
    Booking.find({ status: 'confirmed', preferredDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } })
      .sort({ preferredDate: 1 }).limit(5).lean(),
  ]);
  res.json({
    enquiries: { total: enquiriesTotal, new: enquiriesNew, open: enquiriesOpen },
    bookings: { total: bookingsTotal, pending: bookingsPending, confirmed: bookingsConfirmed, completed: bookingsCompleted },
    content: { servicesTotal, servicesActive, awards, testimonials, testimonialsPublished, places, media: mediaCount, pages },
    recentEnquiries,
    recentBookings,
    upcoming,
  });
}));

router.use('/services', crudRouter(Service, serviceSchema, { slugFrom: 'title' }));
router.use('/awards', crudRouter(Award, awardSchema));
router.use('/testimonials', crudRouter(Testimonial, testimonialSchema));
router.use('/gaya-places', crudRouter(GayaPlace, gayaPlaceSchema, { slugFrom: 'name' }));
router.use('/enquiries', enquiries);
router.use('/bookings', bookings);
router.use('/media', media);
router.use('/', content);
router.use('/users', requireRole('admin'), users);

export default router;
