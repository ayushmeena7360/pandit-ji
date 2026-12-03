# REST API reference

Base URL: `/api`. All bodies are JSON unless noted. Errors use one shape:

```json
{ "message": "Please check the highlighted fields.", "details": [{ "path": "phone", "message": "Enter a valid phone number" }] }
```

| Status | Meaning |
| --- | --- |
| 400 | Bad request (invalid id, missing file, unsupported image) |
| 401 | Not signed in / session expired |
| 403 | Missing `X-Requested-With` header, or role not allowed |
| 404 | Not found |
| 409 | Conflict (duplicate value, image still in use) |
| 413 | Body too large |
| 422 | Validation failed – see `details` |
| 429 | Rate limit reached |

---

## Public endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | `{ ok, db }` |
| GET | `/site` | Public settings (name, logo, favicon, contact incl. normalised `whatsappNumber`, social, CTA, footer, SEO) and the list of active services `{ _id, title, slug }` |
| GET | `/pages/:key` | Page content. `key` ∈ `home, about, services, gaya, contact, awards, booking` |
| GET | `/services` | Active services in display order. `?home=1` → only those marked *show on homepage* |
| GET | `/services/:slug` | `{ service, related }` – 404 if hidden |
| GET | `/awards` | Active awards |
| GET | `/testimonials` | Published testimonials `{ name, location, content }` |
| GET | `/gaya-places` | Active Gaya Ji places |
| POST | `/enquiries` | Contact form. Rate limited (10 / 15 min / IP) |
| POST | `/bookings` | Booking request. Rate limited. Created with status `pending` |

Also served at the site root: `GET /sitemap.xml`, `GET /robots.txt`.

### POST /enquiries

```json
{
  "name": "Ramesh Kumar",          // required, 2–100
  "phone": "+91 98765 43210",      // required, 10–15 digits
  "email": "ramesh@example.com",   // optional
  "service": "Pind Daan Ritual",   // optional, free text
  "message": "…",                  // optional, ≤ 3000
  "sourcePage": "contact",         // optional
  "website": ""                    // honeypot – must be empty
}
```
→ `201 { message, id }`

### POST /bookings

```json
{
  "name": "Sita Devi",                       // required
  "phone": "9876543210",                     // required
  "email": "",                               // optional
  "service": "<service _id>",                // required, must be an active service
  "preferredDate": "2026-12-20",             // required, YYYY-MM-DD, not in the past
  "preferredTime": "07:30",                  // optional
  "people": 4,                               // optional, 1–1000
  "location": "Vishnupad, Gaya Ji",          // optional
  "requirements": "Gotra: Kashyap",          // optional
  "website": ""                              // honeypot
}
```
→ `201 { message, reference: "PJ-261220-AB12" }`

---

## Authentication

Sessions use a JWT stored in the `pj_admin` cookie (`httpOnly`, `SameSite=Strict`, `Secure` in
production). **Every** request to `/api/auth/*` and `/api/admin/*` that changes data must send
`X-Requested-With: XMLHttpRequest` (CSRF protection). API clients may alternatively send
`Authorization: Bearer <token>`.

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` | `{ user }` + cookie. 10 failed attempts / 15 min / IP |
| POST | `/auth/logout` | – | `{ ok }`, clears cookie |
| GET | `/auth/me` | – | `{ user }` or `{ user: null }` |
| POST | `/auth/change-password` | `{ currentPassword, newPassword }` (≥ 10 chars) | `{ message }`; other sessions are invalidated |

`user` = `{ id, name, email, role, active, lastLoginAt, createdAt }`.

---

## Admin endpoints (`/api/admin`, signed in)

Roles: **admin** = everything. **editor** = everything except `PUT /settings` and `/users/*`.

### Dashboard

| Method | Path | Description |
| --- | --- | --- |
| GET | `/stats` | `{ enquiries: { total, new, open }, bookings: { total, pending, confirmed, completed }, content: { servicesTotal, servicesActive, awards, testimonials, testimonialsPublished, places, media, pages[] }, recentEnquiries[], recentBookings[], upcoming[] }` |

### Content collections

The same routes exist for `services`, `awards`, `testimonials` and `gaya-places`:

| Method | Path | Description |
| --- | --- | --- |
| GET | `/<collection>` | All items (incl. hidden) in display order |
| GET | `/<collection>/:id` | One item |
| POST | `/<collection>` | Create. Appended to the end of the order. `slug` is generated from the title/name when empty and made unique |
| PUT | `/<collection>/:id` | Replace with validated body |
| PATCH | `/<collection>/:id` | Quick toggle: `{ active }`, `{ published }` or `{ showOnHome }` |
| DELETE | `/<collection>/:id` | Delete |
| POST | `/<collection>/reorder` | `{ ids: [id, id, …] }` in the new order |

Bodies – see `server/src/utils/schemas.js`:

- **service**: `title*`, `slug`, `shortDescription`, `description`, `highlights[]`, `image`, `showOnHome`, `active`, `order`, `seo { title, description }`
- **award**: `title*`, `description`, `year`, `image`, `active`, `order`
- **testimonial**: `name*`, `location`, `content*`, `published`, `order`
- **gaya-place**: `name*`, `slug`, `image`, `gallery[]`, `description`, `facts[{ label, text }]`, `active`, `order`

### Pages & settings

| Method | Path | Description |
| --- | --- | --- |
| GET | `/pages` | `[{ key, title, updatedAt }]` for all page keys |
| GET | `/pages/:key` | Full page document |
| PUT | `/pages/:key` | `{ title, content: {…}, seo: { title, description, image } }` – structure of `content` per page is defined in `client/src/admin/pageSchemas.js` |
| GET | `/settings` | Settings document |
| PUT | `/settings` | **admin only** – `{ siteName*, tagline, logo, favicon, contact{…}, social{…}, cta{…}, footer{…}, seo{…} }`. Social links must be full URLs |

### Enquiries

| Method | Path | Description |
| --- | --- | --- |
| GET | `/enquiries?status=&q=&page=&limit=` | `{ items, total, page, pages, counts: { new, contacted, … } }` |
| GET | `/enquiries/:id` | One enquiry |
| PATCH | `/enquiries/:id` | `{ status?: new|contacted|in_progress|completed, notes? }` |
| DELETE | `/enquiries/:id` | Delete |

### Bookings

| Method | Path | Description |
| --- | --- | --- |
| GET | `/bookings?status=&q=&page=&limit=` | Same shape as enquiries. `q` also matches the reference |
| GET | `/bookings/:id` | One booking |
| PATCH | `/bookings/:id` | `{ status?: pending|confirmed|rejected|completed|cancelled, preferredDate?, preferredTime? }`. Status changes are logged as notes |
| POST | `/bookings/:id/notes` | `{ text }` – internal note |
| DELETE | `/bookings/:id` | Delete |

### Media

| Method | Path | Description |
| --- | --- | --- |
| GET | `/media?q=&folder=&page=&limit=` | `{ items, total, page, pages, folders }` |
| GET | `/media/status` | `{ driver, cloudinaryConfigured, ok }` |
| POST | `/media` | `multipart/form-data`: `files` (1–20 images, ≤ 10 MB each; JPG/PNG/WebP/AVIF/GIF), `folder`, `variant` (`default` \| `logo` \| `favicon`), `alt` → created media[] |
| PATCH | `/media/:id` | `{ alt?, folder? }` |
| GET | `/media/:id/usage` | `{ usage: ["Service: Pind Daan Ritual", …] }` |
| POST | `/media/:id/replace` | `multipart/form-data` `file` → `{ media, updatedDocs }`. Every reference to the old URL is updated and the old file removed |
| DELETE | `/media/:id` | 409 with `details` listing usages if the image is in use; add `?force=1` to delete anyway |

### Users (admin only)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/users` | All users |
| POST | `/users` | `{ name, email, password (≥10), role }` |
| PUT | `/users/:id` | `{ name?, role?, active?, password? }` – the last active admin cannot be demoted/disabled |
| DELETE | `/users/:id` | Cannot delete yourself or the last admin |
