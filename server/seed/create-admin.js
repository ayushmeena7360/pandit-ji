/**
 * Creates (or resets the password of) an admin account from environment variables:
 *   ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME (optional)
 * Usage: npm run create-admin
 */
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/index.js';

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.');
  if (ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters.');
  await connectDB();
  const email = ADMIN_EMAIL.toLowerCase().trim();
  let user = await User.findOne({ email });
  if (user) {
    user.password = ADMIN_PASSWORD;
    user.role = 'admin';
    user.active = true;
    await user.save();
    console.log(`[admin] Password reset and admin role ensured for ${email}`);
  } else {
    user = await User.create({ name: ADMIN_NAME || 'Site Administrator', email, password: ADMIN_PASSWORD, role: 'admin' });
    console.log(`[admin] Admin account created for ${email}`);
  }
  console.log('[admin] Remove ADMIN_PASSWORD from .env once you have signed in and changed it.');
}

main()
  .catch((err) => {
    console.error('[admin]', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
