import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { telHref } from '../lib/format';
import { NAV } from './Header';
import { LotusMark, WhatsAppIcon } from './Icons';

const SOCIAL = [
  { key: 'facebook', Icon: Facebook, label: 'Facebook' },
  { key: 'instagram', Icon: Instagram, label: 'Instagram' },
  { key: 'youtube', Icon: Youtube, label: 'YouTube' },
  { key: 'x', Icon: Twitter, label: 'X' },
  { key: 'linkedin', Icon: Linkedin, label: 'LinkedIn' },
];

export default function Footer() {
  const { settings, services, whatsapp } = useSite();
  const c = settings.contact || {};
  const socials = SOCIAL.filter((s) => settings.social?.[s.key]);
  const copyright = (settings.footer?.copyright || '').replace('{year}', new Date().getFullYear());

  return (
    <footer className="bg-maroon-900 text-ivory/75">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.1fr] lg:gap-10">
        <div>
          <Link to="/" className="flex items-center gap-3">
            {settings.logo && <span className="rounded-full bg-ivory p-1"><img src={settings.logo} alt="" className="h-14 w-14 object-contain" loading="lazy" /></span>}
            <span className="font-display text-[1.7rem] font-semibold text-ivory">{settings.siteName}</span>
          </Link>
          {settings.footer?.about && <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed">{settings.footer.about}</p>}
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ key, Icon, label }) => (
                <a key={key} href={settings.social[key]} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory/20 text-ivory/80 transition hover:border-gold-light hover:text-gold-light">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">Explore</h2>
          <ul className="mt-5 space-y-2.5 text-[0.95rem]">
            {NAV.map((n) => <li key={n.to}><Link to={n.to} className="transition hover:text-ivory">{n.label}</Link></li>)}
            <li><Link to="/book" className="transition hover:text-ivory">Book Pandit Ji</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">Services</h2>
          <ul className="mt-5 space-y-2.5 text-[0.95rem]">
            {services.map((s) => <li key={s._id}><Link to={`/services/${s.slug}`} className="transition hover:text-ivory">{s.title}</Link></li>)}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">Contact</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem]">
            {c.address && <li className="flex gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-light" /><span>{c.address}</span></li>}
            {c.phone && <li className="flex gap-3"><Phone className="mt-1 h-4 w-4 shrink-0 text-gold-light" /><a href={telHref(c.phone)} className="hover:text-ivory">{c.phone}</a></li>}
            {c.alternatePhone && <li className="flex gap-3"><Phone className="mt-1 h-4 w-4 shrink-0 text-gold-light" /><a href={telHref(c.alternatePhone)} className="hover:text-ivory">{c.alternatePhone}</a></li>}
            {c.email && <li className="flex gap-3"><Mail className="mt-1 h-4 w-4 shrink-0 text-gold-light" /><a href={`mailto:${c.email}`} className="break-all hover:text-ivory">{c.email}</a></li>}
            <li className="flex gap-3"><WhatsAppIcon className="mt-1 h-4 w-4 shrink-0 text-gold-light" /><a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="hover:text-ivory">Chat on WhatsApp</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-[0.85rem] text-ivory/55 sm:flex-row">
          <p>{copyright}</p>
          <LotusMark className="h-5 w-9 text-gold/70" />
        </div>
      </div>
    </footer>
  );
}
