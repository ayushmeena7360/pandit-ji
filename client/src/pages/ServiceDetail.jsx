import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, Mail, Phone } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { useSite } from '../context/SiteContext';
import { paragraphs, telHref } from '../lib/format';
import { serviceMessage } from '../lib/whatsapp';
import Seo from '../components/Seo';
import Img from '../components/Img';
import PageHero from '../components/PageHero';
import BookingForm from '../components/BookingForm';
import { ErrorState, PageLoader } from '../components/States';
import { WhatsAppIcon } from '../components/Icons';
import NotFound from './NotFound';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useFetch(`/services/${slug}`);
  const booking = useFetch('/pages/booking');
  const { settings, whatsapp } = useSite();
  const c = settings.contact || {};

  if (loading) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const { service: s, related = [] } = data;

  return (
    <>
      <Seo title={s.seo?.title || s.title} description={s.seo?.description || s.shortDescription} image={s.image} />
      <PageHero eyebrow="Religious service" title={s.title} text={s.shortDescription} image={s.image} crumbs={[{ label: 'Services', to: '/services' }, { label: s.title }]}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={whatsapp(serviceMessage(s.title))} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" />Book on WhatsApp</a>
          <a href="#book" className="btn-primary">Request booking</a>
        </div>
      </PageHero>

      <section className="py-16 md:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <article>
            <div className="img-frame aspect-[16/10] shadow-soft lg:hidden"><Img src={s.image} alt={s.title} /></div>
            <h2 className="mt-10 font-display text-display-md lg:mt-0">About this ritual</h2>
            <div className="prose-site mt-5 text-[1.08rem] text-ink-soft">{paragraphs(s.description || s.shortDescription).map((p, i) => <p key={i}>{p}</p>)}</div>
            {s.highlights?.length > 0 && (
              <>
                <h3 className="mt-12 font-display text-2xl">What is included</h3>
                <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                  {s.highlights.map((h) => <li key={h} className="flex gap-3 border-b border-line py-3"><Check className="mt-1 h-4 w-4 shrink-0 text-saffron" />{h}</li>)}
                </ul>
              </>
            )}

            <div id="book" className="mt-16 scroll-mt-28 border border-line bg-white p-6 sm:p-10">
              <h2 className="font-display text-display-md">Request this service</h2>
              <p className="mt-2 text-ink-muted">Fill in your details and preferred date – Pandit Ji’s team will get in touch to confirm.</p>
              <div className="mt-8">
                <BookingForm defaultServiceId={s._id} notice={booking.data?.content?.notice} successMessage={booking.data?.content?.successMessage} />
              </div>
            </div>
          </article>

          <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
            <div className="bg-maroon p-8 text-ivory">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">Speak with Pandit Ji</p>
              <p className="mt-3 font-display text-2xl leading-snug">Questions about {s.title}?</p>
              <div className="mt-6 space-y-3">
                <a href={whatsapp(serviceMessage(s.title))} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>
                {c.phone && <a href={telHref(c.phone)} className="btn-light w-full"><Phone className="h-4 w-4" />Call {c.phone}</a>}
                {c.email && <a href={`mailto:${c.email}?subject=${encodeURIComponent(s.title)}`} className="flex items-center justify-center gap-2 pt-2 text-sm text-ivory/75 hover:text-ivory"><Mail className="h-4 w-4" />Email us</a>}
              </div>
            </div>
            {related.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-saffron-600">Other services</p>
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {related.map((r) => (
                    <li key={r._id}>
                      <Link to={`/services/${r.slug}`} className="group flex items-center gap-4 py-4">
                        <div className="img-frame h-16 w-16 shrink-0"><Img src={r.image} alt="" /></div>
                        <span className="flex-1 font-display text-lg leading-snug group-hover:text-maroon">{r.title}</span>
                        <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-1 group-hover:text-maroon" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
