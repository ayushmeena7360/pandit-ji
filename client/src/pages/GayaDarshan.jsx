import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Expand } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { paragraphs } from '../lib/format';
import Seo from '../components/Seo';
import Img from '../components/Img';
import PageHero from '../components/PageHero';
import ClosingCta from '../components/ClosingCta';
import Lightbox from '../components/Lightbox';
import { ErrorState, PageLoader } from '../components/States';

export default function GayaDarshan() {
  const page = useFetch('/pages/gaya');
  const places = useFetch('/gaya-places');
  const [lightbox, setLightbox] = useState(null);

  if (page.loading || places.loading) return <PageLoader />;
  if (page.error || places.error) return <ErrorState error={page.error || places.error} onRetry={() => { page.reload(); places.reload(); }} />;
  const c = page.data?.content || {};
  const { hero = {}, worship = {} } = c;
  const list = places.data || [];
  const gallery = [
    ...list.flatMap((p) => [p.image, ...(p.gallery || [])].filter(Boolean).map((src) => ({ src, title: p.name }))),
    ...(c.gallery || []).filter(Boolean).map((src) => ({ src, title: '' })),
  ];
  const openImage = (src) => setLightbox(Math.max(0, gallery.findIndex((g) => g.src === src)));

  return (
    <>
      <Seo title={page.data.title || 'Gaya Ji Darshan'} pageSeo={page.data.seo} />
      <PageHero eyebrow={hero.eyebrow} title={hero.heading} text={hero.text} image={hero.image} crumbs={[{ label: page.data.title || 'Gaya Ji Darshan' }]} />

      <section className="py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-saffron-600">{c.places?.heading || 'Main Temples'}</p>
              <ol className="mt-5 space-y-1 border-l border-line">
                {list.map((p, i) => (
                  <li key={p._id}>
                    <a href={`#${p.slug}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[0.95rem] text-ink-soft transition hover:border-saffron hover:text-maroon">
                      <span className="mr-2 font-display text-gold">{String(i + 1).padStart(2, '0')}</span>{p.name}
                    </a>
                  </li>
                ))}
                {worship.heading && (
                  <li><a href="#places-of-worship" className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[0.95rem] text-ink-soft hover:border-saffron hover:text-maroon">{worship.heading}</a></li>
                )}
              </ol>
            </div>
          </aside>

          <div>
            {c.places?.eyebrow && <p className="eyebrow">{c.places.eyebrow}</p>}
            <h2 className="mt-4 font-display text-display-lg">{c.places?.heading || 'Main Temples'}</h2>

            <div className="mt-6 divide-y divide-line">
              {list.map((p, i) => (
                <article key={p._id} id={p.slug} className="reveal scroll-mt-28 py-12 first:pt-8">
                  <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10">
                    <button type="button" onClick={() => openImage(p.image)} className="group img-frame relative aspect-[4/3] self-start text-left" aria-label={`View image of ${p.name}`}>
                      <Img src={p.image} alt={p.name} className="transition-transform duration-700 group-hover:scale-[1.03]" />
                      <span className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center bg-ivory/90 text-ink opacity-0 transition group-hover:opacity-100"><Expand className="h-4 w-4" /></span>
                    </button>
                    <div>
                      <p className="font-display text-lg text-gold">{String(i + 1).padStart(2, '0')}</p>
                      <h3 className="mt-1 font-display text-[2rem] leading-tight text-maroon">{p.name}</h3>
                      <div className="prose-site mt-4 text-ink-soft">{paragraphs(p.description).map((t, k) => <p key={k}>{t}</p>)}</div>
                    </div>
                  </div>
                  {p.facts?.length > 0 && (
                    <dl className="mt-8 grid gap-x-10 border-t border-line sm:grid-cols-2">
                      {p.facts.map((f, k) => (
                        <div key={k} className="border-b border-line py-4">
                          {f.label && <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron-600">{f.label}</dt>}
                          <dd className="mt-1.5 text-[0.98rem] text-ink-soft">{f.text}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {p.gallery?.length > 0 && (
                    <div className="mt-6 flex gap-3 overflow-x-auto">
                      {p.gallery.map((g) => (
                        <button key={g} type="button" onClick={() => openImage(g)} className="img-frame h-24 w-32 shrink-0"><Img src={g} alt={p.name} /></button>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {worship.heading && (
        <section id="places-of-worship" className="scroll-mt-24 border-t border-line bg-cream py-20 md:py-28">
          <div className="container-x grid gap-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
            <div className="reveal">
              <p className="eyebrow">Pind Daan Vedis</p>
              <h2 className="mt-4 font-display text-display-lg">{worship.heading}</h2>
              {worship.intro && <p className="lede mt-5">{worship.intro}</p>}
              <div className="prose-site mt-6 text-ink-soft">{paragraphs(worship.text).map((t, k) => <p key={k}>{t}</p>)}</div>
              {worship.sarovars && (
                <div className="mt-10">
                  <h3 className="font-display text-2xl">Sarovars &amp; ponds</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {worship.sarovars.split(',').map((s) => s.trim()).filter(Boolean).map((s) => (
                      <li key={s} className="border border-gold/40 bg-ivory px-3 py-1.5 text-sm text-ink">{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Link to="/services/pind-daan-ritual" className="link-underline mt-10">Pind Daan with Pandit Ji<ArrowRight className="h-4 w-4" /></Link>
            </div>
            {worship.image && (
              <figure className="reveal lg:sticky lg:top-28 lg:self-start">
                <button type="button" onClick={() => setLightbox(gallery.length)} className="img-frame block aspect-square w-full border-[8px] border-ivory shadow-soft">
                  <Img src={worship.image} alt={worship.imageCaption || worship.heading} />
                </button>
                {worship.imageCaption && <figcaption className="mt-3 text-center font-deva text-[0.95rem] text-ink-muted">{worship.imageCaption}</figcaption>}
              </figure>
            )}
          </div>
        </section>
      )}

      <ClosingCta />
      {lightbox !== null && (
        <Lightbox
          items={worship.image ? [...gallery, { src: worship.image, title: worship.imageCaption }] : gallery}
          index={lightbox}
          onIndex={setLightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
