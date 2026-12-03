import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { telHref } from '../lib/format';
import { LotusMark, WhatsAppIcon } from './Icons';

/** Site-wide closing call to action (edited in Admin → Settings). */
export default function ClosingCta() {
  const { settings, whatsapp } = useSite();
  const cta = settings.cta || {};
  if (!cta.heading) return null;
  return (
    <section className="relative overflow-hidden bg-maroon text-ivory">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #F4ECDF 1px, transparent 0)', backgroundSize: '22px 22px' }} />
      <div className="container-x relative flex flex-col items-center py-20 text-center md:py-24">
        <LotusMark className="h-8 w-14 text-gold-light" />
        {cta.eyebrow && <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-gold-light">{cta.eyebrow}</p>}
        <h2 className="mt-3 max-w-2xl text-balance font-display text-display-lg text-ivory">{cta.heading}</h2>
        {cta.text && <p className="mt-4 max-w-xl text-lg text-ivory/75">{cta.text}</p>}
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="btn bg-ivory text-maroon hover:bg-cream">{cta.buttonLabel || 'Contact us'}</Link>
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>
          {settings.contact?.phone && <a href={telHref(settings.contact.phone)} className="btn-light"><Phone className="h-4 w-4" />{settings.contact.phone}</a>}
        </div>
      </div>
    </section>
  );
}
