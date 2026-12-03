import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = ['new', 'contacted', 'in_progress', 'completed'];

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, default: '', trim: true, lowercase: true, maxlength: 120 },
    service: { type: String, default: '', maxlength: 120 },
    message: { type: String, default: '', maxlength: 3000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'new', index: true },
    notes: { type: String, default: '', maxlength: 3000 },
    sourcePage: { type: String, default: '' },
  },
  { timestamps: true },
);

enquirySchema.index({ createdAt: -1 });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
