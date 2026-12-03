import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

const abs = (url) => (!url ? '' : /^https?:/.test(url) ? url : `${window.location.origin}${url}`);

/** Per-page metadata. `pageSeo` is the page's own SEO block from the admin; falls back to site settings. */
export default function Seo({ title, description, image, pageSeo = {}, noindex = false }) {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const siteName = settings.siteName || 'Panditjiingaya';
  const isHome = pathname === '/';
  const fullTitle = pageSeo.title || (isHome ? settings.seo?.title || siteName : title ? `${title} | ${siteName}` : siteName);
  const desc = pageSeo.description || description || settings.seo?.description || '';
  const img = abs(pageSeo.image || image || settings.seo?.ogImage || settings.logo);
  const url = `${window.location.origin}${pathname}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      {img && <meta property="og:image" content={img} />}
      <meta name="twitter:card" content="summary_large_image" />
      {settings.favicon && <link rel="icon" href={settings.favicon} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
}
