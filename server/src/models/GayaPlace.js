import mongoose from 'mongoose';

const factSchema = new mongoose.Schema(
  { label: { type: String, default: '' }, text: { type: String, default: '' } },
  { _id: false },
);

const gayaPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    image: { type: String, default: '' },
    gallery: [{ type: String }],
    description: { type: String, default: '' },
    facts: [factSchema],
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const GayaPlace = mongoose.model('GayaPlace', gayaPlaceSchema);
