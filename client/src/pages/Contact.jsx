import { Mail, MapPin, Phone } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { useSite } from '../context/SiteContext';
import { telHref } from '../lib/format';
import Seo from '../components/Seo';
import PageHero from '../components/PageHero';
import EnquiryForm from '../components/EnquiryForm';
import { ErrorState, PageLoader } from '../components/States';
import { WhatsAppIcon } from '../components/Icons';

export default function Contact() {
  const { data, loading, error, reload } = useFetch('/pages/contact');
  const { settings, whatsapp } = useSite();
  if (loading) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const c = data?.content || {};
  const contact = settings.contact || {};
  const mapSrc = contact.mapQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&z=15&output=embed` : '';

  const rows = [
    contact.phone && { Icon: Phone, label: 'Phone', value: contact.phone, href: telHref(contact.phone) },
    contact.alternatePhone && { Icon: Phone, label: 'Alternate phone', value: contact.alternatePhone, href: telHref(contact.alternatePhone) },
    { Icon: WhatsAppIcon, label: 'WhatsApp', value: 'Chat with Pandit Ji', href: whatsapp(), external: true },
    contact.email && { Icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
    contact.address && { Icon: MapPin, label: 'Address', value: contact.address },
  ].filter(Boolean);

  return (
    <>
      <Seo title={data.title || 'Contact'} pageSeo={data.seo} />
      <PageHero eyebrow={c.hero?.eyebrow} title={c.hero?.heading} image={c.hero?.image} crumbs={[{ label: data.title || 'Contact' }]} />

      <section className="py-16 md:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow">Reach us</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {rows.map(({ Icon, label, value, href, external }) => (
                <li key={label} className="flex gap-4 py-5">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-saffron-50 text-saffron-600"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">{label}</p>
                    {href
                      ? <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="mt-0.5 block break-words text-lg text-ink hover:text-maroon">{value}</a>
                      : <p className="mt-0.5 text-lg text-ink">{value}</p>}
                  </div>
                </li>
              ))}
              {contact.hours && <li className="py-5 text-ink-soft"><span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">Hours</span><p className="mt-0.5">{contact.hours}</p></li>}
            </ul>
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-8 w-full sm:w-auto"><WhatsAppIcon className="h-4 w-4" />Message on WhatsApp</a>
          </div>

          <div className="border border-line bg-white p-6 sm:p-10">
            {c.form?.eyebrow && <p className="eyebrow">{c.form.eyebrow}</p>}
            <h2 className="mt-3 font-display text-display-md">{c.form?.heading}</h2>
            {c.form?.text && <p className="mt-3 text-ink-soft">{c.form.text}</p>}
            <div className="mt-8"><EnquiryForm successMessage={c.form?.successMessage} /></div>
          </div>
        </div>
      </section>

      {c.showMap !== false && mapSrc && (
        <section aria-label="Map" className="border-t border-line">
          <iframe title={`Map – ${contact.address || contact.mapQuery}`} src={mapSrc} className="block h-[420px] w-full grayscale-[30%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </section>
      )}
    </>
  );
}
