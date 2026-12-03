# Deployment

In production a **single Node process** serves the API, the built React app and (with local storage)
the uploaded images. It injects page-specific `<title>`, description, canonical and Open Graph tags into
`index.html` for every public URL, so search engines and WhatsApp/Facebook link previews see real content.

## 1. Database – MongoDB Atlas (recommended)

1. Create a free/shared cluster at <https://cloud.mongodb.com>.
2. *Database Access* → add a database user with a strong password.
3. *Network Access* → allow your server's IP (or `0.0.0.0/0` for PaaS hosts with changing IPs).
4. *Connect → Drivers* → copy the connection string into `MONGODB_URI`, adding the database name,
   e.g. `mongodb+srv://USER:PASSWORD@cluster0.xxxx.mongodb.net/panditjiingaya?retryWrites=true&w=majority`.

## 2. Images – choose a storage driver

| Host type | Use |
| --- | --- |
| VPS / dedicated server with a persistent disk (Hostinger VPS, DigitalOcean, Lightsail…) | `STORAGE_DRIVER=local` – files in `server/uploads/`. Include this folder in backups. |
| PaaS with an ephemeral disk (Render, Railway, Heroku, Fly without volumes) | `STORAGE_DRIVER=cloudinary` |

**Cloudinary:** sign up at <https://cloudinary.com>, open *Dashboard → API Keys* and copy *Cloud name*,
*API Key* and *API Secret* into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
Images are delivered with `f_auto,q_auto`. *Admin → Media library* shows a warning if the driver is
`cloudinary` but credentials are missing.

> Switching drivers later only affects new uploads; existing image URLs keep working as long as the
> original storage still exists. To move everything, re-run `npm run seed --prefix server -- --reset` on a fresh
> database or re-upload via *Replace* in the media library.

## 3. Production environment

```
NODE_ENV=production
PORT=5000
SITE_URL=https://panditjiingaya.com
MONGODB_URI=…
JWT_SECRET=…            # ≥ 32 random characters
STORAGE_DRIVER=local    # or cloudinary + CLOUDINARY_* values
# Only for the first run:
ADMIN_EMAIL=…
ADMIN_PASSWORD=…
```

The server refuses to start in production without a strong `JWT_SECRET`.

## 4a. Deploy on a VPS (Ubuntu + Nginx + PM2)

```bash
# Node 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs
sudo npm i -g pm2

git clone <your-repo> /var/www/panditjiingaya && cd /var/www/panditjiingaya
npm run install:all
cp server/.env.example server/.env && nano server/.env   # fill in production values
npm run build
npm run seed            # first deployment only
pm2 start server/src/index.js --name panditjiingaya
pm2 save && pm2 startup
```

Nginx site (`/etc/nginx/sites-available/panditjiingaya`):

```nginx
server {
  server_name panditjiingaya.com www.panditjiingaya.com;
  client_max_body_size 25m;          # image uploads
  location / {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/panditjiingaya /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx -d panditjiingaya.com -d www.panditjiingaya.com
```

Updating: `git pull && npm run install:all && npm run build && pm2 restart panditjiingaya`.

## 4b. Deploy on Render (Blueprint – `render.yaml`)

The repository contains a `render.yaml` Blueprint. Before deploying, have ready:

- a **MongoDB Atlas** connection string (step 1),
- **Cloudinary** cloud name, API key and API secret (step 2 – required, Render's free plan has no persistent disk),
- the email and a strong password (≥ 10 characters) for the first admin.

Steps:

1. Render dashboard → **New → Blueprint** → connect GitHub and pick this repository (branch `master`).
2. Render lists the variables marked `sync: false`. Enter `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Leave `SITE_URL` empty to use the
   `onrender.com` address, or set your custom domain. `JWT_SECRET` is generated automatically.
3. **Apply.** The first start detects the empty database, uploads the website images to Cloudinary,
   loads all content and creates the admin account (watch the *Logs* tab for `[seed] Done`).
4. Open `https://<service>.onrender.com/admin/login`, sign in, change the password, then delete
   `ADMIN_PASSWORD` in *Environment*.
5. Atlas → *Network Access*: allow `0.0.0.0/0` (Render free instances have no fixed outbound IP).

Notes: free instances sleep after ~15 minutes without traffic, so the first visit afterwards takes
30–60 s. Upgrade to a paid instance for an always-on site. Each push to `master` redeploys automatically.
Custom domain: *Settings → Custom Domains* in Render, then update `SITE_URL`.

**Cannot sign in?** Check the Render *Logs* for `[admin] Admin account created`. If content loading
failed (`[startup] Loading website content failed`), fix the variable it names and redeploy; it retries
automatically. To reset a forgotten admin password without a shell, set `ADMIN_EMAIL`, a new
`ADMIN_PASSWORD` and `ADMIN_RESET_PASSWORD=true`, redeploy, sign in, then delete `ADMIN_RESET_PASSWORD`.

**Railway / other PaaS:** build `npm install --prefix server --omit=dev && npm install --prefix client --include=dev && npm run build --prefix client`,
start `node server/src/index.js`, same environment variables with `STORAGE_DRIVER=cloudinary`.

## 4c. Hostinger (Node.js hosting / VPS)

On a Hostinger VPS follow 4a. On Hostinger's managed Node.js hosting, set the application root to the
repository, entry file `server/src/index.js`, add the environment variables in hPanel, run
`npm run install:all && npm run build` once, then `npm run seed`. Use Cloudinary if the plan's file
system is not persistent across deploys.

## 5. After go-live checklist

- [ ] Sign in at `/admin/login`, change the password, remove `ADMIN_PASSWORD` from the environment.
- [ ] Settings: confirm phone, WhatsApp number and message, email, address, map location; add social links.
- [ ] Send a test enquiry and a test booking from the live site, then delete them in the dashboard.
- [ ] Submit `https://<domain>/sitemap.xml` in Google Search Console.
- [ ] Check a link preview by pasting the URL into WhatsApp.
- [ ] Schedule MongoDB backups (Atlas does this automatically on paid tiers) and back up `server/uploads/` if using local storage.

## Security notes

- The admin lives at `/admin`; it is excluded via `robots.txt` and `noindex`.
- Cookies are `Secure` in production – serve the site over HTTPS only.
- `app.set('trust proxy', 1)` is enabled so rate limiting uses the real client IP behind Nginx/PaaS proxies.
- Content-Security-Policy allows Google Fonts, Google Maps embeds and Cloudinary images; update
  `server/src/app.js` if you add other third-party resources.
