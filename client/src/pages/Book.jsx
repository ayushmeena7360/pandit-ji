import { useSearchParams } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { useSite } from '../context/SiteContext';
import { telHref } from '../lib/format';
import Seo from '../components/Seo';
import PageHero from '../components/PageHero';
import BookingForm from '../components/BookingForm';
import { ErrorState, PageLoader } from '../components/States';
import { WhatsAppIcon } from '../components/Icons';

export default function Book() {
  const { data, loading, error, reload } = useFetch('/pages/booking');
  const process = useFetch('/pages/home');
  const { services, settings, whatsapp } = useSite();
  const [params] = useSearchParams();
  const pre = services.find((s) => s.slug === params.get('service'));

  if (loading) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const c = data?.content || {};
  const steps = process.data?.content?.process?.steps || [];

  return (
    <>
      <Seo title={data.title || 'Book Pandit Ji'} pageSeo={data.seo} />
      <PageHero eyebrow={c.hero?.eyebrow} title={c.hero?.heading} text={c.hero?.text} crumbs={[{ label: data.title || 'Book Pandit Ji' }]} />
      <section className="py-16 md:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
          <div className="border border-line bg-white p-6 sm:p-10">
            <BookingForm key={pre?._id || 'none'} defaultServiceId={pre?._id || ''} notice={c.notice} successMessage={c.successMessage} />
          </div>
          <aside className="space-y-10">
            {steps.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-saffron-600">How it works</p>
                <ol className="mt-5 space-y-6">
                  {steps.map((s, i) => (
                    <li key={i} className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/60 font-display text-lg text-maroon">{i + 1}</span>
                      <div><p className="font-display text-xl">{s.title}</p><p className="mt-1 text-[0.95rem] text-ink-soft">{s.text}</p></div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div className="border-t border-line pt-8">
              <p className="font-display text-2xl">Prefer to talk?</p>
              <div className="mt-5 flex flex-col gap-3">
                <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" />WhatsApp Pandit Ji</a>
                {settings.contact?.phone && <a href={telHref(settings.contact.phone)} className="btn-outline"><Phone className="h-4 w-4" />Call {settings.contact.phone}</a>}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
