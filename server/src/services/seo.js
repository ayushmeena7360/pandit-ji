import fs from 'node:fs/promises';
import { env } from '../config/env.js';
import { Setting, Page, Service } from '../models/index.js';

const STATIC_ROUTES = [
  { path: '/', page: 'home', priority: '1.0', changefreq: 'weekly' },
  { path: '/about', page: 'about', priority: '0.8', changefreq: 'monthly' },
  { path: '/services', page: 'services', priority: '0.9', changefreq: 'weekly' },
  { path: '/gaya-ji-darshan', page: 'gaya', priority: '0.8', changefreq: 'monthly' },
  { path: '/awards', page: 'awards', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', page: 'contact', priority: '0.7', changefreq: 'yearly' },
  { path: '/book', page: 'booking', priority: '0.7', changefreq: 'yearly' },
];

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const absolute = (url) => (!url ? '' : /^https?:\/\//.test(url) ? url : `${env.siteUrl}${url.startsWith('/') ? '' : '/'}${url}`);

export async function buildSitemap() {
  const services = await Service.find({ active: true }).select('slug updatedAt').lean();
  const pages = await Page.find().select('key updatedAt').lean();
  const lastmod = (key) => pages.find((p) => p.key === key)?.updatedAt;
  const urls = [
    ...STATIC_ROUTES.map((r) => ({ loc: r.path, lastmod: lastmod(r.page), priority: r.priority, changefreq: r.changefreq })),
    ...services.map((s) => ({ loc: `/services/${s.slug}`, lastmod: s.updatedAt, priority: '0.8', changefreq: 'monthly' })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${esc(env.siteUrl + u.loc)}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`)
    .join('\n')}\n</urlset>\n`;
}

export function buildRobots() {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${env.siteUrl}/sitemap.xml\n`;
}

/** Resolves title/description/image for a public URL so crawlers and link previews get real metadata. */
export async function metaForPath(pathname) {
  const settings = await Setting.getSite();
  const siteName = settings.siteName || 'Panditjiingaya';
  const base = {
    title: settings.seo?.title || siteName,
    description: settings.seo?.description || '',
    image: settings.seo?.ogImage || settings.logo || '',
    favicon: settings.favicon || '',
    url: `${env.siteUrl}${pathname === '/' ? '' : pathname}`,
    siteName,
    settings,
    noindex: pathname.startsWith('/admin'),
  };

  const serviceMatch = pathname.match(/^\/services\/([a-z0-9-]+)\/?$/);
  if (serviceMatch) {
    const svc = await Service.findOne({ slug: serviceMatch[1], active: true }).lean();
    if (svc) {
      return {
        ...base,
        title: `${svc.seo?.title || svc.title} | ${siteName}`,
        description: svc.seo?.description || svc.shortDescription || base.description,
        image: svc.image || base.image,
      };
    }
    return base;
  }

  const route = STATIC_ROUTES.find((r) => r.path === pathname.replace(/\/$/, '') || (r.path === '/' && pathname === '/'));
  if (!route) return base;
  const page = await Page.findOne({ key: route.page }).select('title seo content').lean();
  if (!page) return base;
  const title = page.seo?.title || (route.page === 'home' ? base.title : `${page.title} | ${siteName}`);
  return {
    ...base,
    title,
    description: page.seo?.description || base.description,
    image: page.seo?.image || base.image,
  };
}

export function renderHead(meta) {
  const s = meta.settings;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" data-rh="true" />`,
    `<link rel="canonical" href="${esc(meta.url)}" data-rh="true" />`,
    `<meta property="og:type" content="website" data-rh="true" />`,
    `<meta property="og:site_name" content="${esc(meta.siteName)}" data-rh="true" />`,
    `<meta property="og:title" content="${esc(meta.title)}" data-rh="true" />`,
    `<meta property="og:description" content="${esc(meta.description)}" data-rh="true" />`,
    `<meta property="og:url" content="${esc(meta.url)}" data-rh="true" />`,
    meta.image ? `<meta property="og:image" content="${esc(absolute(meta.image))}" data-rh="true" />` : '',
    `<meta name="twitter:card" content="summary_large_image" data-rh="true" />`,
    meta.favicon ? `<link rel="icon" href="${esc(meta.favicon)}" />` : '',
    meta.noindex ? '<meta name="robots" content="noindex, nofollow" />' : '',
  ];
  if (s && !meta.noindex) {
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: meta.siteName,
      description: s.seo?.description || undefined,
      url: env.siteUrl,
      image: s.logo ? absolute(s.logo) : undefined,
      telephone: s.contact?.phone || undefined,
      email: s.contact?.email || undefined,
      address: s.contact?.address ? { '@type': 'PostalAddress', streetAddress: s.contact.address, addressCountry: 'IN' } : undefined,
      sameAs: Object.values(s.social || {}).filter(Boolean),
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.filter(Boolean).join('\n    ');
}

let templateCache;
export async function renderIndexHtml(indexPath, pathname) {
  if (!templateCache || !env.isProd) templateCache = await fs.readFile(indexPath, 'utf8');
  const meta = await metaForPath(pathname);
  return templateCache.replace(/<title>.*?<\/title>/s, '').replace('<!--app-head-->', renderHead(meta));
}
