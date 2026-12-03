import mongoose from 'mongoose';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'rejected', 'completed', 'cancelled'];

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, maxlength: 2000 },
    by: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, default: '', trim: true, lowercase: true, maxlength: 120 },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    serviceTitle: { type: String, required: true },
    preferredDate: { type: Date, required: true },
    preferredTime: { type: String, default: '' },
    people: { type: Number, min: 1, max: 1000 },
    location: { type: String, default: '', maxlength: 200 },
    requirements: { type: String, default: '', maxlength: 3000 },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending', index: true },
    statusChangedAt: Date,
    internalNotes: [noteSchema],
  },
  { timestamps: true },
);

bookingSchema.index({ createdAt: -1 });

bookingSchema.pre('validate', function setReference(next) {
  if (!this.reference) {
    const d = new Date();
    const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    this.reference = `PJ-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
  next();
});

export const Booking = mongoose.model('Booking', bookingSchema);
