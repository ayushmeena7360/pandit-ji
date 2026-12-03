import { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import Seo from '../components/Seo';
import Img from '../components/Img';
import PageHero from '../components/PageHero';
import ClosingCta from '../components/ClosingCta';
import Lightbox from '../components/Lightbox';
import { ErrorState, PageLoader } from '../components/States';

export default function Awards() {
  const page = useFetch('/pages/awards');
  const awards = useFetch('/awards');
  const [index, setIndex] = useState(null);

  if (page.loading || awards.loading) return <PageLoader />;
  if (page.error || awards.error) return <ErrorState error={page.error || awards.error} onRetry={() => { page.reload(); awards.reload(); }} />;
  const hero = page.data?.content?.hero || {};
  const list = awards.data || [];

  return (
    <>
      <Seo title={page.data.title || 'Awards'} pageSeo={page.data.seo} />
      <PageHero eyebrow={hero.eyebrow} title={hero.heading} text={hero.text} crumbs={[{ label: page.data.title || 'Awards' }]} />
      <section className="py-16 md:py-24">
        <div className="container-x">
          {list.length === 0 && <p className="py-16 text-center text-ink-muted">Awards will be added here soon.</p>}
          <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>li]:mb-8">
            {list.map((a, i) => (
              <li key={a._id} className="reveal break-inside-avoid">
                <button type="button" onClick={() => setIndex(i)} className="group block w-full text-left">
                  <div className="overflow-hidden border border-line bg-white p-2.5 transition duration-500 group-hover:shadow-lift">
                    <Img src={a.image} alt={a.title} className="w-full transition-transform duration-700 group-hover:scale-[1.02]" />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-[1.45rem] leading-snug text-ink group-hover:text-maroon">{a.title}</h2>
                    {a.year && <span className="shrink-0 text-sm text-ink-muted">{a.year}</span>}
                  </div>
                  {a.description && <p className="mt-1 text-[0.95rem] text-ink-soft">{a.description}</p>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ClosingCta />
      {index !== null && (
        <Lightbox items={list.map((a) => ({ src: a.image, title: a.title, text: a.description }))} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
      )}
    </>
  );
}
