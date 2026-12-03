import mongoose from 'mongoose';

export const PAGE_KEYS = ['home', 'about', 'services', 'gaya', 'contact', 'awards', 'booking'];

/**
 * Editable page content. `content` is a structured object whose shape is
 * described per page in client/src/admin/pageSchemas.js – the admin renders
 * its editor from that schema and the public pages read the same keys.
 */
const pageSchema = new mongoose.Schema(
  {
    key: { type: String, enum: PAGE_KEYS, required: true, unique: true },
    title: { type: String, default: '' },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      image: { type: String, default: '' },
    },
  },
  { timestamps: true, minimize: false },
);

export const Page = mongoose.model('Page', pageSchema);
