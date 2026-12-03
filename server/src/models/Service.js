import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, default: '', maxlength: 600 },
    description: { type: String, default: '' },
    highlights: [{ type: String, trim: true }],
    image: { type: String, default: '' },
    showOnHome: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
    },
  },
  { timestamps: true },
);

serviceSchema.index({ active: 1, order: 1 });

export const Service = mongoose.model('Service', serviceSchema);
