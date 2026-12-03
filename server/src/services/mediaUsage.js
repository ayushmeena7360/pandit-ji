import { Setting, Page, Service, Award, GayaPlace } from '../models/index.js';

const MODELS = [
  { model: Setting, label: 'Settings' },
  { model: Page, label: 'Page', name: (d) => d.key },
  { model: Service, label: 'Service', name: (d) => d.title },
  { model: Award, label: 'Award', name: (d) => d.title },
  { model: GayaPlace, label: 'Gaya Ji place', name: (d) => d.name },
];

/** Lists where an image URL is referenced across site content. */
export async function findUsage(url) {
  const usage = [];
  for (const { model, label, name } of MODELS) {
    // eslint-disable-next-line no-await-in-loop
    const docs = await model.find().lean();
    for (const doc of docs) {
      if (JSON.stringify(doc).includes(url)) usage.push(name ? `${label}: ${name(doc)}` : label);
    }
  }
  return usage;
}

function deepReplace(value, from, to) {
  if (typeof value === 'string') return value === from ? to : value;
  if (Array.isArray(value)) return value.map((v) => deepReplace(v, from, to));
  if (value && typeof value === 'object' && !(value instanceof Date) && value.constructor === Object) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepReplace(v, from, to)]));
  }
  return value;
}

/** Replaces every reference to `from` with `to` (used when an image is replaced). */
export async function replaceUrlEverywhere(from, to) {
  let updated = 0;
  for (const { model } of MODELS) {
    // eslint-disable-next-line no-await-in-loop
    const docs = await model.find().lean();
    for (const doc of docs) {
      if (!JSON.stringify(doc).includes(from)) continue;
      const { _id, __v, createdAt, updatedAt, ...rest } = doc;
      const next = deepReplace(rest, from, to);
      // eslint-disable-next-line no-await-in-loop
      await model.updateOne({ _id }, { $set: next });
      updated += 1;
    }
  }
  return updated;
}
