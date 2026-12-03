import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { storageStatus } from './services/storage.js';
import { ensureAdmin, hasContent, seedContent } from '../seed/seeder.js';

/**
 * On hosts without a shell (e.g. Render free plan) the database is seeded automatically the
 * first time the server starts against an empty database. Disable with SEED_ON_START=false.
 */
async function firstRunSetup() {
  if (process.env.SEED_ON_START !== 'false') {
    try {
      if (!(await hasContent())) {
        console.log('[startup] No website content yet – loading it (an unfinished earlier attempt is cleared first).');
        // reset only clears content collections; users, enquiries and bookings are kept.
        await seedContent({ reset: true });
      }
    } catch (err) {
      console.error(`[startup] Loading website content failed: ${err.message}`);
      console.error('[startup] Check MONGODB_URI and the CLOUDINARY_* variables, then redeploy – it will retry automatically.');
    }
  }
  // Runs even if content loading failed, so the admin can always sign in.
  try {
    await ensureAdmin();
  } catch (err) {
    console.error(`[startup] Creating the admin account failed: ${err.message}`);
  }
}

async function main() {
  await connectDB();
  const storage = storageStatus();
  if (!storage.ok) console.warn('[storage] STORAGE_DRIVER=cloudinary but Cloudinary credentials are missing – uploads will fail.');
  await firstRunSetup();
  const app = createApp();
  app.listen(env.port, () => console.log(`[api] listening on port ${env.port} (storage: ${storage.driver})`));
}

main().catch((err) => {
  console.error('[startup] failed:', err.message);
  process.exit(1);
});
