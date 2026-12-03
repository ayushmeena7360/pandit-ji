import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { useSite } from '../context/SiteContext';
import { serviceMessage } from '../lib/whatsapp';
import Seo from '../components/Seo';
import Img from '../components/Img';
import PageHero from '../components/PageHero';
import ClosingCta from '../components/ClosingCta';
import { ErrorState, PageLoader } from '../components/States';
import { WhatsAppIcon } from '../components/Icons';

export default function Services() {
  const page = useFetch('/pages/services');
  const list = useFetch('/services');
  const { whatsapp } = useSite();

  if (page.loading || list.loading) return <PageLoader />;
  if (page.error || list.error) return <ErrorState error={page.error || list.error} onRetry={() => { page.reload(); list.reload(); }} />;
  const hero = page.data?.content?.hero || {};
  const services = list.data || [];

  return (
    <>
      <Seo title={page.data.title || 'Services'} pageSeo={page.data.seo} />
      <PageHero eyebrow={hero.eyebrow} title={hero.heading} text={hero.text} image={hero.image} crumbs={[{ label: page.data.title || 'Services' }]} />

      {services.length > 1 && (
        <nav aria-label="Services on this page" className="sticky top-[68px] z-20 border-b border-line bg-ivory/95 backdrop-blur-sm">
          <div className="container-x scrollbar-thin flex gap-6 overflow-x-auto py-3 text-sm">
            {services.map((s) => (
              <a key={s._id} href={`#${s.slug}`} className="shrink-0 whitespace-nowrap text-ink-soft transition hover:text-maroon">{s.title}</a>
            ))}
          </div>
        </nav>
      )}

      <div className="py-8 md:py-14">
        {services.length === 0 && <p className="container-x py-16 text-center text-ink-muted">Services will be listed here soon.</p>}
        {services.map((s, i) => (
          <section key={s._id} id={s.slug} className="scroll-mt-32 py-12 md:py-16">
            <div className={`container-x grid items-center gap-10 md:grid-cols-2 lg:gap-20 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
              <div className="reveal">
                <div className="img-frame aspect-[4/3] shadow-soft">
                  <Img src={s.image} alt={s.title} />
                </div>
              </div>
              <div className="reveal">
                <p className="font-display text-[1.3rem] text-gold">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="mt-2 font-display text-display-md">
                  <Link to={`/services/${s.slug}`} className="hover:text-maroon">{s.title}</Link>
                </h2>
                <p className="mt-4 text-ink-soft">{s.shortDescription}</p>
                {s.highlights?.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {s.highlights.slice(0, 4).map((h) => <li key={h} className="border border-line bg-white px-3 py-1 text-sm text-ink-soft">{h}</li>)}
                  </ul>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={whatsapp(serviceMessage(s.title))} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" />Book on WhatsApp</a>
                  <Link to={`/book?service=${s.slug}`} className="btn-outline"><CalendarCheck className="h-4 w-4" />Request booking</Link>
                </div>
                <Link to={`/services/${s.slug}`} className="link-underline mt-6">Full details<ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </section>
        ))}
      </div>
      <ClosingCta />
    </>
  );
}
