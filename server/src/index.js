import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { storageStatus } from './services/storage.js';

async function main() {
  await connectDB();
  const storage = storageStatus();
  if (!storage.ok) console.warn('[storage] STORAGE_DRIVER=cloudinary but Cloudinary credentials are missing – uploads will fail.');
  const app = createApp();
  app.listen(env.port, () => console.log(`[api] listening on http://localhost:${env.port} (storage: ${storage.driver})`));
}

main().catch((err) => {
  console.error('[startup] failed:', err.message);
  process.exit(1);
});
