import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { telHref } from '../lib/format';
import { WhatsAppIcon } from './Icons';

export const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services', dropdown: true },
  { to: '/gaya-ji-darshan', label: 'Gaya Ji Darshan' },
  { to: '/awards', label: 'Awards' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { settings, services, whatsapp } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const c = settings.contact || {};

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const linkCls = ({ isActive }) =>
    `relative whitespace-nowrap py-2 text-[0.95rem] font-medium tracking-wide transition-colors ${isActive ? 'text-maroon' : 'text-ink-soft hover:text-maroon'}
     after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-saffron after:transition-transform after:duration-300 ${isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'}`;

  return (
    <>
      <div className="hidden bg-maroon-900 text-[0.82rem] text-ivory/80 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          {c.address && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-gold-light" />{c.address}</p>}
          <div className="flex items-center gap-6">
            {c.phone && <a href={telHref(c.phone)} className="flex items-center gap-2 hover:text-ivory"><Phone className="h-3.5 w-3.5 text-gold-light" />{c.phone}</a>}
            {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-ivory"><Mail className="h-3.5 w-3.5 text-gold-light" />{c.email}</a>}
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-40 border-b bg-ivory/95 backdrop-blur-sm transition-all duration-300 ${scrolled ? 'border-line shadow-[0_6px_24px_-18px_rgba(42,28,23,0.5)]' : 'border-transparent'}`}>
        <div className={`container-x flex items-center justify-between gap-6 transition-all duration-300 ${scrolled ? 'h-[68px]' : 'h-[84px]'}`}>
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={`${settings.siteName || 'Home'} – home`}>
            {settings.logo && <img src={settings.logo} alt="" className={`shrink-0 object-contain transition-all duration-300 ${scrolled ? 'h-11 w-11' : 'h-14 w-14'}`} />}
            <span className="min-w-0 leading-none">
              <span className="block truncate font-display text-[1.55rem] font-semibold text-maroon">{settings.siteName}</span>
              {settings.tagline && <span className="mt-1 block truncate text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-saffron-600">{settings.tagline}</span>}
            </span>
          </Link>

          <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
            {NAV.map((item) => (item.dropdown && services.length ? (
              <div key={item.to} className="group relative">
                <NavLink to={item.to} className={linkCls}>
                  <span className="inline-flex items-center gap-1">{item.label}<ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" /></span>
                </NavLink>
                <div className="invisible absolute left-1/2 top-full w-72 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <ul className="rounded-sm border border-line bg-white py-2 shadow-lift">
                    {services.map((s) => (
                      <li key={s._id}>
                        <Link to={`/services/${s.slug}`} className="block px-5 py-2 text-[0.93rem] text-ink-soft transition hover:bg-cream hover:text-maroon">{s.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkCls}>{item.label}</NavLink>
            )))}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            <Link to="/book" className="btn-primary px-5 py-2.5">Book Pandit Ji</Link>
          </div>

          <button type="button" className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-maroon xl:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-50 transition-[visibility] duration-300 xl:hidden ${open ? 'visible' : 'pointer-events-none invisible'}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <div className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-ivory shadow-lift transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'}`} role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-[76px] items-center justify-between border-b border-line px-5">
            <span className="font-display text-xl font-semibold text-maroon">{settings.siteName}</span>
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-ink" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-6 w-6" /></button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5 py-4" aria-label="Mobile">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `block border-b border-line/70 py-3.5 font-display text-[1.55rem] ${isActive ? 'text-maroon' : 'text-ink'}`}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="space-y-3 border-t border-line p-5">
            <Link to="/book" className="btn-primary w-full">Book Pandit Ji</Link>
            <div className="grid grid-cols-2 gap-3">
              {c.phone && <a href={telHref(c.phone)} className="btn-outline px-3"><Phone className="h-4 w-4" />Call</a>}
              <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn-whatsapp px-3"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
