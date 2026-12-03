/**
 * Seeds the database with the reference website's content and images.
 *   npm run seed                              – seeds an empty database (refuses if content already exists)
 *   npm run seed --prefix server -- --reset   – replaces all website content (keeps users, enquiries & bookings)
 */
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { ensureAdmin, hasContent, seedContent } from './seeder.js';

async function main() {
  await connectDB();
  const reset = process.argv.includes('--reset');
  if ((await hasContent()) && !reset) {
    console.log('[seed] Content already exists. Run `npm run seed --prefix server -- --reset` to replace website content.');
  } else {
    await seedContent({ reset });
  }
  await ensureAdmin();
}

main()
  .catch((err) => {
    console.error('[seed] failed:', err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
