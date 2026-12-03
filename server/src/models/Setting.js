import mongoose from 'mongoose';

/** Site-wide settings. A single document (key: "site"). */
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    siteName: { type: String, default: '' },
    tagline: { type: String, default: '' },
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },
    contact: {
      phone: { type: String, default: '' },
      alternatePhone: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      whatsappMessage: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
      mapQuery: { type: String, default: '' },
      hours: { type: String, default: '' },
    },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      x: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    cta: {
      eyebrow: { type: String, default: '' },
      heading: { type: String, default: '' },
      text: { type: String, default: '' },
      buttonLabel: { type: String, default: '' },
    },
    footer: {
      about: { type: String, default: '' },
      copyright: { type: String, default: '' },
    },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: { type: String, default: '' },
      ogImage: { type: String, default: '' },
    },
  },
  { timestamps: true, minimize: false },
);

settingSchema.statics.getSite = async function getSite() {
  let doc = await this.findOne({ key: 'site' });
  if (!doc) doc = await this.create({ key: 'site' });
  return doc;
};

export const Setting = mongoose.model('Setting', settingSchema);
