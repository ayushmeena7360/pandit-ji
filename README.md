# Panditjiingaya – Religious Services Website & Admin Dashboard

A full-stack website for **Panditjiingaya** (Pandit Subodh Shastri Ji, Gaya Ji) with a complete admin
dashboard. All website content – text, images, services, Gaya Ji places, awards, testimonials, contact
details and SEO – is stored in MongoDB and editable from `/admin` without touching code.

| Part | Stack |
| --- | --- |
| Public website | React 18, React Router 7, Tailwind CSS 3, Lucide icons, react-helmet-async (Vite) |
| Admin dashboard | Same React app, lazy-loaded into a separate bundle under `/admin` |
| API | Node.js 18+, Express 4, Mongoose 8, Zod validation |
| Auth | bcrypt password hashing, JWT in an `httpOnly` + `SameSite=Strict` cookie, roles (`admin`, `editor`) |
| Images | `sharp` optimisation (auto-rotate, resize, WebP) → local disk **or** Cloudinary |

Content was taken from the reference site <https://panditjiingaya.com/> (Home, About, Services, Gaya Ji
Darshan, Contact, Awards) and loaded by the seed script – see [Content notes](#content-notes).

---

## Project structure

```
.
├── package.json              # root helper scripts (dev / build / start / seed)
├── client/                   # React app (public site + admin)
│   ├── index.html            # contains <!--app-head--> where the server injects SEO tags
│   ├── tailwind.config.js    # design tokens: colours, fonts, type scale
│   └── src/
│       ├── App.jsx           # routes (admin is lazy-loaded)
│       ├── components/       # Header, Footer, PageHero, forms, Lightbox, WhatsApp button…
│       ├── pages/            # Home, About, Services, ServiceDetail, GayaDarshan, Contact, Awards, Book
│       ├── context/          # SiteContext (settings), AuthContext, ToastContext
│       ├── hooks/            # useFetch (cached data fetching), useReveal (scroll animations)
│       ├── lib/              # api client, WhatsApp link builder, formatters
│       └── admin/
│           ├── AdminApp.jsx, AdminLayout.jsx
│           ├── pageSchemas.js        # editable structure of every page (drives the page editor)
│           ├── components/           # ui kit, SchemaForm, MediaPicker, CollectionManager
│           └── pages/                # Dashboard, Enquiries, Bookings, Services, Awards, …
├── server/
│   ├── .env.example
│   ├── src/
│   │   ├── index.js, app.js  # bootstrap, security headers, static/SPA serving
│   │   ├── config/           # env + db
│   │   ├── models/           # Mongoose schemas (see docs/DATA-MODEL.md)
│   │   ├── routes/           # public.js, auth.js, admin/*
│   │   ├── middleware/       # auth, validation, upload, errors
│   │   ├── services/         # storage (local/Cloudinary), media usage, SEO (sitemap/meta)
│   │   └── utils/            # zod schemas, slugify, helpers
│   ├── seed/                 # seed.js, create-admin.js, data.js + assets/ (reference images)
│   ├── tests/api.test.js     # end-to-end API tests (node:test)
│   └── uploads/              # local image storage (git-ignored)
└── docs/
    ├── API.md                # REST API reference
    ├── DATA-MODEL.md         # MongoDB collections
    └── DEPLOYMENT.md         # VPS, Render/Railway, Cloudinary, MongoDB Atlas
```

---

## Installation (local development)

**Requirements:** Node.js 18.18+ (20/22 recommended) and MongoDB 6+ running locally
(or a MongoDB Atlas connection string).

```bash
# 1. Install all dependencies (root, server, client)
npm run install:all

# 2. Create the server environment file
cp server/.env.example server/.env
#    then edit server/.env – at minimum set JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD

# 3. Load the website content, images and first admin account
npm run seed

# 4. Start API (port 5000) and website (port 5173) together
npm run dev
```

Open <http://localhost:5173> for the website and <http://localhost:5173/admin/login> for the dashboard.
The Vite dev server proxies `/api`, `/uploads`, `/sitemap.xml` and `/robots.txt` to the API.

### Environment variables (`server/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | – | `development` or `production` |
| `PORT` | – | API port (default `5000`) |
| `SITE_URL` | prod | Public URL, e.g. `https://panditjiingaya.com` – used in sitemap, canonical and Open Graph tags |
| `CORS_ORIGINS` | – | Comma-separated origins allowed in development (default `http://localhost:5173`) |
| `MONGODB_URI` | ✔ | MongoDB connection string |
| `JWT_SECRET` | ✔ | Random string, **min. 32 characters in production**. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | – | Session length (default `7d`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | seed only | First admin account; used by `npm run seed` / `npm run create-admin`. Remove the password after first login. |
| `STORAGE_DRIVER` | – | `local` (default) or `cloudinary` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | if cloudinary | From the Cloudinary console → *Dashboard → API Keys* |
| `CLOUDINARY_FOLDER` | – | Folder prefix in Cloudinary (default `panditjiingaya`) |

Credentials are only ever read from the environment – nothing secret is committed. `server/.env` is git-ignored.

---

## Admin setup

1. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (≥ 10 characters) in `server/.env`.
2. Run `npm run seed` (fresh database) **or** `npm run create-admin` (existing database – also resets
   that account's password if it already exists).
3. Sign in at `/admin/login`, open **My account** and change the password.
4. Remove `ADMIN_PASSWORD` from the environment.
5. Add staff under **Users**:
   - **Admin** – everything, including Settings and Users.
   - **Editor** – content, media, enquiries and bookings; cannot change Settings or Users.

### What the dashboard manages

| Section | What you can do |
| --- | --- |
| Dashboard | Totals for enquiries, pending enquiries, booking requests, confirmed/completed bookings, services; recent enquiries & bookings; upcoming confirmed rituals; content overview |
| Enquiries | Filter by status (New, Contacted, In Progress, Completed), search, view details, add notes, change status, delete, WhatsApp/call/email the customer |
| Bookings | Requests arrive as **Pending** (the visitor is told it is not confirmed). Confirm, reject, complete or cancel; reschedule; internal notes timeline; WhatsApp the customer with a prefilled message that matches the status |
| Pages | Edit every text, image, button and SEO field of Home, About, Services, Gaya Ji Darshan, Contact, Awards and Booking pages. Homepage sections can be hidden and re-ordered |
| Services | Add / edit / delete, image, long description, key points, show/hide, show on homepage, display order, per-service SEO |
| Gaya Ji Places | Temples and sacred sites with description, facts, main image and gallery |
| Awards / Testimonials | Add, edit, delete, publish/unpublish, order |
| Media library | Upload (multi-file, drag & drop), preview, alt text, **replace** (updates every page using the image), delete with “where is this used” check, reuse anywhere through the image picker |
| Settings | Logo, favicon, site name, tagline, phone, WhatsApp number & default message, email, address, map location, social links, closing call-to-action, footer, default SEO |

Every save is live immediately on the public site.

---

## Scripts

| Command (from repo root) | Description |
| --- | --- |
| `npm run install:all` | Install root, server and client dependencies |
| `npm run dev` | API + Vite dev server with hot reload |
| `npm run build` | Production build of the React app into `client/dist` |
| `npm start` | Start the API; in production it also serves `client/dist` |
| `npm run seed` | Seed website content & images (`npm run seed --prefix server -- --reset` replaces existing content; users, enquiries and bookings are kept) |
| `npm run create-admin` | Create/reset an admin from `ADMIN_*` env vars |
| `npm test --prefix server` | End-to-end API tests against a temporary `<db>_test` database |

---

## Features at a glance

- **WhatsApp** – floating button, hero CTA, per-service “Book on WhatsApp”, contact page, booking
  confirmation screen and admin replies. Links use `https://wa.me/<number>?text=<encoded message>`.
  The number and default message are edited in Settings (10-digit numbers get `+91`).
- **Forms** – client-side and server-side (Zod) validation, honeypot spam field, rate limiting
  (10 submissions / 15 min / IP), friendly errors and loading states.
- **SEO** – per-page meta title/description/OG image from the admin, server-side injection of those tags
  into the HTML for crawlers and link previews, canonical URLs, LocalBusiness JSON-LD, dynamic
  `sitemap.xml` (includes every active service), `robots.txt` (blocks `/admin` and `/api`), semantic
  HTML with one `h1` per page.
- **Performance** – images re-encoded to WebP (max 2000 px), lazy-loading, admin split into its own
  bundle, long-term caching for hashed assets, gzip compression.
- **Security** – Helmet (CSP, HSTS, frame protection), bcrypt (12 rounds), httpOnly SameSite=Strict
  cookie, CSRF header check on every admin write, login rate limiting, sessions invalidated on password
  change, role checks, upload type/size limits, path-safe file storage, no stack traces in production.
- **Responsive** – mobile-first layouts, full-screen mobile menu, card lists instead of tables on
  small screens in the admin, bottom-sheet dialogs on phones.

---

## Content notes

All business content comes from the reference website. A few things worth reviewing with the client
(all editable in the dashboard):

- The reference **Services** page lists the marriage paragraph (“Conducting marriages and other
  important rites…”) under a “Housewarming Ceremony” heading. It is published here as its own service,
  **Marriage & Other Important Rites**, and Housewarming uses the homepage description.
- The services page heading “Rituals” (Havan & Yajna text) is titled **Havan & Yajna**.
- **Message Rituals** is kept exactly as named on the reference site.
- Homepage figures (*20+ Expert Pandits*, *98% Purity and Devotion*, *98% Personalized Service*) are
  copied from the reference site. Clear the “Figure” field in *Pages → Home → Highlights* to show the
  text without numbers.
- Testimonials (Seema Sharma, Rajesh Kumar) and the nine awards are the ones on the reference site.
- No social media links, opening hours or alternate phone were published on the reference site;
  these fields are empty and appear automatically once filled in Settings.
- The map uses the published address (“Near Mangla Gauri, Gaya Ji, Bihar 823001”); refine the
  *Google Maps location* in Settings for an exact pin.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) to go live.
