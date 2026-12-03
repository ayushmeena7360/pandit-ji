import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Phone, Quote } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { useSite } from '../context/SiteContext';
import { telHref } from '../lib/format';
import { serviceMessage } from '../lib/whatsapp';
import Seo from '../components/Seo';
import Img from '../components/Img';
import SectionHeading from '../components/SectionHeading';
import ClosingCta from '../components/ClosingCta';
import { ErrorState, PageLoader } from '../components/States';
import { LotusMark, WhatsAppIcon } from '../components/Icons';

const DEVANAGARI_DIGITS = ['१', '२', '३', '४', '५', '६', '७', '८', '९'];

function Hero({ hero = {} }) {
  const { settings, whatsapp } = useSite();
  return (
    <section className="relative overflow-hidden bg-ivory">
      <div className="pointer-events-none absolute -right-40 top-10 hidden h-[560px] w-[560px] rounded-full border border-gold/20 lg:block" aria-hidden="true" />
      <div className="container-x grid items-center gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-rise">
          {hero.eyebrow && <p className="eyebrow">{hero.eyebrow}</p>}
          <h1 className="mt-5 text-balance font-display text-display-xl text-maroon">{hero.heading}</h1>
          {hero.description && <p className="lede mt-6 max-w-xl text-pretty">{hero.description}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={hero.primaryLink || '/book'} className="btn-primary">{hero.primaryLabel || 'Book Pandit Ji'}<ArrowRight className="h-4 w-4" /></Link>
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" />{hero.whatsappLabel || 'WhatsApp'}</a>
          </div>
          {settings.contact?.phone && (
            <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-ink-muted">
              <span>Speak with Pandit Ji directly</span>
              <a href={telHref(settings.contact.phone)} className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-maroon">
                <Phone className="h-4 w-4 text-saffron" />{settings.contact.phone}
              </a>
            </p>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[460px] animate-fade lg:mr-0">
          <div className="absolute -right-3 -top-3 bottom-10 left-16 rounded-t-full border border-gold/50 sm:-right-4 sm:-top-4" aria-hidden="true" />
          <div className="img-frame relative ml-auto aspect-[3/4] w-[82%] rounded-t-full shadow-lift">
            <Img src={hero.image} alt="Ganga aarti ritual" priority />
          </div>
          {hero.secondaryImage && (
            <div className="img-frame absolute -bottom-6 left-0 aspect-[4/3] w-[52%] border-[6px] border-ivory shadow-lift sm:-bottom-8">
              <Img src={hero.secondaryImage} alt="Hindu ritual offerings over the sacred fire" priority />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Highlights({ data }) {
  if (!data?.items?.length) return null;
  return (
    <section className="border-y border-line bg-ivory">
      <div className="container-x grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {data.items.map((h, i) => (
          <div key={i} className="reveal flex gap-5 py-8 md:px-8 md:first:pl-0 md:last:pr-0" style={{ transitionDelay: `${i * 90}ms` }}>
            {h.value && <p className="w-[4.6rem] shrink-0 font-display text-[2.6rem] font-semibold leading-none text-saffron">{h.value}</p>}
            <div>
              <p className="font-display text-xl font-semibold text-ink">{h.title}</p>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-muted">{h.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Ganesh({ data }) {
  return (
    <section className="bg-cream py-20 md:py-28">
      <div className="container-x grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="reveal relative mx-auto w-full max-w-[340px]">
          <div className="img-frame aspect-[4/5] rounded-t-full border-[10px] border-ivory shadow-soft">
            <Img src={data.image} alt="Lord Ganesh" />
          </div>
        </div>
        <div className="reveal max-w-xl">
          {data.mantra && <p className="font-deva text-2xl text-gold">{data.mantra}</p>}
          <h2 className="mt-4 font-display text-display-lg">{data.heading}</h2>
          <p className="lede mt-5">{data.text}</p>
          {data.ctaLabel && <Link to={data.ctaLink || '/about'} className="link-underline mt-8">{data.ctaLabel}<ArrowRight className="h-4 w-4" /></Link>}
        </div>
      </div>
    </section>
  );
}

function Intro({ data }) {
  return (
    <section className="py-20 md:py-28">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div className="reveal order-2 lg:order-1">
          {data.eyebrow && <p className="eyebrow">{data.eyebrow}</p>}
          <h2 className="mt-4 font-display text-display-lg">{data.heading}</h2>
          <p className="mt-6 font-display text-[1.55rem] leading-snug text-ink-soft sm:text-[1.75rem]">{data.text}</p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            {data.ctaLabel && <Link to={data.ctaLink || '/about'} className="btn-outline">{data.ctaLabel}</Link>}
            <Link to="/awards" className="link-underline">Awards &amp; honours<ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <figure className="reveal relative order-1 mx-auto w-full max-w-md lg:order-2">
          <div className="img-frame aspect-[4/5] shadow-lift">
            <Img src={data.image} alt={data.imageCaption || ''} />
          </div>
          {data.imageCaption && (
            <figcaption className="absolute -bottom-5 left-5 right-5 bg-maroon px-5 py-4 text-ivory shadow-lift sm:left-auto sm:right-[-1.25rem] sm:max-w-[16rem]">
              <span className="block font-display text-xl leading-tight">{data.imageCaption}</span>
              <span className="mt-1 block text-xs uppercase tracking-[0.2em] text-gold-light">Gaya Ji, Bihar</span>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}

function Services({ data, services }) {
  const { whatsapp } = useSite();
  const [active, setActive] = useState(0);
  if (!services.length) return null;
  const current = services[active] || services[0];
  return (
    <section className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={data.eyebrow} title={data.heading} text={data.text} className="reveal" />
          <Link to="/services" className="link-underline reveal">All services<ArrowRight className="h-4 w-4" /></Link>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_0.75fr] lg:gap-16">
          <ol className="divide-y divide-line border-y border-line">
            {services.map((s, i) => (
              <li key={s._id} className="reveal" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <article className="group grid gap-5 py-8 sm:grid-cols-[auto_1fr] sm:gap-8">
                  <span className={`font-display text-[2.2rem] leading-none transition-colors ${active === i ? 'text-saffron' : 'text-gold/70'}`}>{String(i + 1).padStart(2, '0')}.</span>
                  <div>
                    <div className="img-frame mb-5 aspect-[16/9] lg:hidden"><Img src={s.image} alt={s.title} /></div>
                    <h3 className="font-display text-[1.75rem] leading-tight">
                      <Link to={`/services/${s.slug}`} className="transition-colors group-hover:text-maroon">{s.title}</Link>
                    </h3>
                    <p className="mt-3 text-ink-soft">{s.shortDescription}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.95rem]">
                      <Link to={`/services/${s.slug}`} className="link-underline">Read more<ArrowUpRight className="h-4 w-4" /></Link>
                      <a href={whatsapp(serviceMessage(s.title))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-[#1F7A4D] hover:underline">
                        <WhatsAppIcon className="h-4 w-4" />Book on WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="img-frame aspect-[4/5] rounded-t-full shadow-soft">
                {services.map((s, i) => (
                  <Img key={s._id} src={s.image} alt="" className={`absolute inset-0 transition-opacity duration-700 ${i === active ? '!opacity-100' : '!opacity-0'}`} />
                ))}
              </div>
              <p className="mt-5 text-center font-display text-xl italic text-ink-soft">{current?.title}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaBand({ data }) {
  return (
    <section className="bg-saffron-50">
      <div className="container-x grid items-stretch gap-0 md:grid-cols-2">
        <div className="img-frame -mx-5 aspect-[4/3] sm:-mx-8 md:mx-0 md:aspect-auto md:min-h-[420px]">
          <Img src={data.image} alt="" />
        </div>
        <div className="reveal flex flex-col justify-center py-14 md:py-20 md:pl-14 lg:pl-20">
          <LotusMark className="h-7 w-12 text-saffron" />
          <h2 className="mt-5 font-display text-display-lg">{data.heading}</h2>
          <p className="lede mt-4 max-w-md">{data.text}</p>
          {data.buttonLabel && <Link to={data.buttonLink || '/contact'} className="btn-primary mt-8 self-start">{data.buttonLabel}<ArrowRight className="h-4 w-4" /></Link>}
        </div>
      </div>
    </section>
  );
}

function Process({ data }) {
  const steps = data.steps || [];
  return (
    <section className="py-20 md:py-28">
      <div className="container-x">
        <SectionHeading eyebrow={data.eyebrow} title={data.heading} align="center" className="reveal" />
        <ol className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          <div className="absolute left-[16.6%] right-[16.6%] top-8 hidden h-px bg-gradient-to-r from-gold/0 via-gold/60 to-gold/0 md:block" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={i} className="reveal relative text-center" style={{ transitionDelay: `${i * 120}ms` }}>
              <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-ivory font-deva text-2xl text-maroon">
                {DEVANAGARI_DIGITS[i] || i + 1}
              </span>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-saffron-600">Step {String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 font-display text-[1.6rem]">{s.title}</h3>
              <p className="mx-auto mt-3 max-w-xs text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex justify-center">
          <Link to="/book" className="btn-primary">Request a booking<ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

function Recognition({ data, awards }) {
  if (!awards.length) return null;
  return (
    <section className="overflow-hidden bg-cream py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={data.eyebrow} title={data.heading} text={data.text} className="reveal" />
          <Link to="/awards" className="link-underline reveal">{data.ctaLabel || 'View all awards'}<ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
      <div className="container-x mt-12">
        <ul className="scrollbar-thin -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8">
          {awards.slice(0, 8).map((a) => (
            <li key={a._id} className="w-[62%] shrink-0 snap-start sm:w-[38%] md:w-[27%] lg:w-[22%]">
              <Link to="/awards" className="group block">
                <div className="img-frame aspect-[3/4] border border-line bg-white p-2 transition group-hover:shadow-soft">
                  <Img src={a.image} alt={a.title} className="transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-3 font-display text-lg leading-snug text-ink group-hover:text-maroon">{a.title}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Testimonials({ data, items }) {
  if (!items.length) return null;
  return (
    <section className="py-20 md:py-28">
      <div className="container-x">
        <SectionHeading eyebrow={data.eyebrow} title={data.heading} text={data.text} align="center" className="reveal" />
        <div className={`mt-14 grid gap-px overflow-hidden border border-line bg-line ${items.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {items.slice(0, 4).map((t) => (
            <figure key={t._id} className="reveal flex flex-col bg-ivory p-8 sm:p-10">
              <Quote className="h-8 w-8 text-gold" aria-hidden="true" />
              <blockquote className="mt-5 flex-1 font-display text-[1.45rem] leading-snug text-ink">“{t.content}”</blockquote>
              <figcaption className="mt-7 flex items-center gap-3 text-sm">
                <span className="h-px w-8 bg-saffron" />
                <span className="font-semibold uppercase tracking-[0.18em] text-ink-soft">{t.name}</span>
                {t.location && <span className="text-ink-muted">· {t.location}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const page = useFetch('/pages/home');
  const services = useFetch('/services?home=1');
  const testimonials = useFetch('/testimonials');
  const awards = useFetch('/awards');

  if (page.loading) return <PageLoader />;
  if (page.error) return <ErrorState error={page.error} onRetry={page.reload} />;

  const c = page.data?.content || {};
  const order = c.sectionOrder?.length ? c.sectionOrder : ['highlights', 'ganesh', 'intro', 'services', 'ctaBand', 'process', 'recognition', 'testimonials'];
  const on = (key) => c[key] && c[key].enabled !== false;

  const render = {
    highlights: () => <Highlights data={c.highlights} />,
    ganesh: () => <Ganesh data={c.ganesh} />,
    intro: () => <Intro data={c.intro} />,
    services: () => <Services data={c.services} services={services.data || []} />,
    ctaBand: () => <CtaBand data={c.ctaBand} />,
    process: () => <Process data={c.process} />,
    recognition: () => <Recognition data={c.recognition} awards={awards.data || []} />,
    testimonials: () => <Testimonials data={c.testimonials} items={testimonials.data || []} />,
  };

  return (
    <>
      <Seo pageSeo={page.data?.seo} />
      <Hero hero={c.hero} />
      {order.filter((k) => render[k] && on(k)).map((k) => <div key={k} id={k}>{render[k]()}</div>)}
      <ClosingCta />
    </>
  );
}
