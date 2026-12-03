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
  if (process.env.SEED_ON_START === 'false') return;
  try {
    if (!(await hasContent())) {
      console.log('[startup] Empty database detected – loading website content.');
      await seedContent();
    }
    await ensureAdmin();
  } catch (err) {
    console.error('[startup] Automatic seeding failed:', err.message);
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
