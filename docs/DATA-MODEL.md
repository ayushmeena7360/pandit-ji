# MongoDB data model

Mongoose models live in `server/src/models/`. All collections have `createdAt` / `updatedAt`.

## users
| Field | Type | Notes |
| --- | --- | --- |
| name | String | required |
| email | String | unique, lower-case |
| password | String | bcrypt hash (12 rounds), never returned by the API |
| role | `admin` \| `editor` | |
| active | Boolean | disabled users cannot sign in |
| lastLoginAt, passwordChangedAt | Date | tokens issued before `passwordChangedAt` are rejected |

## settings (single document, `key: "site"`)
`siteName`, `tagline`, `logo`, `favicon`,
`contact { phone, alternatePhone, whatsapp, whatsappMessage, email, address, mapQuery, hours }`,
`social { facebook, instagram, youtube, x, linkedin }`,
`cta { eyebrow, heading, text, buttonLabel }`,
`footer { about, copyright }` (`{year}` placeholder),
`seo { title, description, keywords, ogImage }`.

## pages
| Field | Type | Notes |
| --- | --- | --- |
| key | `home` \| `about` \| `services` \| `gaya` \| `contact` \| `awards` \| `booking` | unique |
| title | String | page name used in tab titles / breadcrumbs |
| content | Mixed | structured per page – shape defined in `client/src/admin/pageSchemas.js` |
| seo | `{ title, description, image }` | overrides the defaults from settings |

Example (`home`): `content.hero { eyebrow, heading, description, primaryLabel, primaryLink, whatsappLabel, image, secondaryImage }`,
`content.sectionOrder [..]`, and one object per section (`highlights`, `ganesh`, `intro`, `services`,
`ctaBand`, `process`, `recognition`, `testimonials`), each with `enabled`.

## services
`title*`, `slug*` (unique), `shortDescription`, `description` (paragraphs separated by blank lines),
`highlights [String]`, `image`, `showOnHome`, `active`, `order`, `seo { title, description }`.
Index: `{ active, order }`.

## awards
`title*`, `description`, `year`, `image`, `active`, `order`.

## testimonials
`name*`, `location`, `content*`, `published`, `order`.

## gayaplaces
`name*`, `slug*` (unique), `image`, `gallery [String]`, `description`, `facts [{ label, text }]`, `active`, `order`.

## enquiries
`name*`, `phone*`, `email`, `service` (title text), `message`,
`status` (`new` → `contacted` → `in_progress` → `completed`), `notes` (internal), `sourcePage`.
Indexes: `status`, `createdAt`.

## bookings
| Field | Type | Notes |
| --- | --- | --- |
| reference | String | unique, e.g. `PJ-261220-AB12` |
| name*, phone*, email | String | |
| service | ObjectId → services | |
| serviceTitle | String | snapshot, so history survives service renames/deletes |
| preferredDate* | Date | stored at 00:00 UTC |
| preferredTime | String | `HH:mm`, optional |
| people | Number | optional |
| location, requirements | String | |
| status | `pending` \| `confirmed` \| `rejected` \| `completed` \| `cancelled` | default `pending` |
| statusChangedAt | Date | |
| internalNotes | `[{ text, by, createdAt }]` | status changes are logged automatically |

## media
`url`, `provider` (`local` \| `cloudinary`), `key` (relative path or Cloudinary public_id), `originalName`,
`mimetype`, `size`, `width`, `height`, `alt`, `folder`, `uploadedBy → users`.

Content documents store image **URLs**. Replacing an image in the media library rewrites every
reference to the old URL across settings, pages, services, awards and Gaya Ji places.
