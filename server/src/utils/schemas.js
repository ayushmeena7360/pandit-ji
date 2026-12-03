import { z } from 'zod';

const trimmed = (max) => z.string().trim().max(max);
export const optionalEmail = z.union([z.literal(''), z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'))]).default('');
export const phone = z
  .string()
  .trim()
  .refine((v) => /^[+\d][\d\s-]{6,18}$/.test(v) && v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15, {
    message: 'Enter a valid phone number',
  });
const imageUrl = z.string().trim().max(1000).default('');
const honeypot = z.string().max(0, 'Invalid submission').optional();

export const enquirySchema = z.object({
  name: trimmed(100).min(2, 'Please enter your name'),
  phone,
  email: optionalEmail,
  service: trimmed(120).default(''),
  message: trimmed(3000).min(5, 'Please write a short message').or(z.literal('')).default(''),
  sourcePage: trimmed(200).default(''),
  website: honeypot,
});

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date');

export const bookingSchema = z.object({
  name: trimmed(100).min(2, 'Please enter your name'),
  phone,
  email: optionalEmail,
  service: z.string().regex(/^[a-f\d]{24}$/i, 'Please choose a service'),
  preferredDate: isoDate.refine((v) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${v}T00:00:00`) >= today;
  }, 'Preferred date cannot be in the past'),
  preferredTime: trimmed(40).default(''),
  people: z.union([z.literal(''), z.coerce.number().int().min(1).max(1000)]).optional(),
  location: trimmed(200).default(''),
  requirements: trimmed(3000).default(''),
  website: honeypot,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
  password: z.string().min(1, 'Enter your password').max(200),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, 'Use at least 10 characters').max(200),
});

export const userCreateSchema = z.object({
  name: trimmed(80).min(2),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(10, 'Use at least 10 characters').max(200),
  role: z.enum(['admin', 'editor']).default('editor'),
});

export const userUpdateSchema = z.object({
  name: trimmed(80).min(2).optional(),
  role: z.enum(['admin', 'editor']).optional(),
  active: z.boolean().optional(),
  password: z.string().min(10, 'Use at least 10 characters').max(200).optional(),
});

export const serviceSchema = z.object({
  title: trimmed(120).min(2, 'Title is required'),
  slug: trimmed(80).default(''),
  shortDescription: trimmed(600).default(''),
  description: trimmed(20000).default(''),
  highlights: z.array(trimmed(300)).max(30).default([]).transform((a) => a.filter(Boolean)),
  image: imageUrl,
  showOnHome: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
  seo: z.object({ title: trimmed(160).default(''), description: trimmed(320).default('') }).default({ title: '', description: '' }),
});

export const awardSchema = z.object({
  title: trimmed(160).min(2, 'Title is required'),
  description: trimmed(3000).default(''),
  year: trimmed(20).default(''),
  image: imageUrl,
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const testimonialSchema = z.object({
  name: trimmed(80).min(2, 'Name is required'),
  location: trimmed(80).default(''),
  content: trimmed(1500).min(5, 'Testimonial text is required'),
  published: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const gayaPlaceSchema = z.object({
  name: trimmed(120).min(2, 'Name is required'),
  slug: trimmed(80).default(''),
  image: imageUrl,
  gallery: z.array(z.string().trim().max(1000)).max(40).default([]).transform((a) => a.filter(Boolean)),
  description: trimmed(20000).default(''),
  facts: z.array(z.object({ label: trimmed(120).default(''), text: trimmed(4000).default('') })).max(40).default([])
    .transform((a) => a.filter((f) => f.label || f.text)),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

const url = z.union([z.literal(''), z.string().trim().max(500).url('Enter a full URL starting with https://')]).default('');

export const settingsSchema = z.object({
  siteName: trimmed(120).min(1, 'Website name is required'),
  tagline: trimmed(200).default(''),
  logo: imageUrl,
  favicon: imageUrl,
  contact: z.object({
    phone: trimmed(30).default(''),
    alternatePhone: trimmed(30).default(''),
    whatsapp: trimmed(30).default(''),
    whatsappMessage: trimmed(300).default(''),
    email: optionalEmail,
    address: trimmed(400).default(''),
    mapQuery: trimmed(300).default(''),
    hours: trimmed(200).default(''),
  }),
  social: z.object({ facebook: url, instagram: url, youtube: url, x: url, linkedin: url }),
  cta: z.object({
    eyebrow: trimmed(80).default(''),
    heading: trimmed(200).default(''),
    text: trimmed(600).default(''),
    buttonLabel: trimmed(60).default(''),
  }),
  footer: z.object({ about: trimmed(1000).default(''), copyright: trimmed(300).default('') }),
  seo: z.object({
    title: trimmed(160).default(''),
    description: trimmed(320).default(''),
    keywords: trimmed(500).default(''),
    ogImage: imageUrl,
  }),
});

export const pageSchema = z.object({
  title: trimmed(160).default(''),
  content: z.record(z.string(), z.any()).default({}),
  seo: z.object({ title: trimmed(160).default(''), description: trimmed(320).default(''), image: imageUrl })
    .default({ title: '', description: '', image: '' }),
});
