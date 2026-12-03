import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { paragraphs } from '../lib/format';
import Seo from '../components/Seo';
import Img from '../components/Img';
import PageHero from '../components/PageHero';
import ClosingCta from '../components/ClosingCta';
import SectionHeading from '../components/SectionHeading';
import { ErrorState, PageLoader } from '../components/States';
import { LotusMark } from '../components/Icons';

export default function About() {
  const { data, loading, error, reload } = useFetch('/pages/about');
  if (loading) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const c = data?.content || {};
  const { hero = {}, who = {}, profile = {}, mission = {}, vision = {}, approach = {}, history = {} } = c;

  return (
    <>
      <Seo title={data.title || 'About'} pageSeo={data.seo} />
      <PageHero eyebrow={hero.eyebrow} title={hero.heading} image={hero.image} crumbs={[{ label: data.title || 'About' }]} />

      {/* Who we are */}
      <section className="py-20 md:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="reveal relative mx-auto w-full max-w-lg">
            <div className="img-frame aspect-square shadow-soft"><Img src={who.image} alt="" /></div>
            {who.secondaryImage && (
              <div className="img-frame absolute -bottom-8 -right-4 hidden aspect-[4/3] w-1/2 border-[6px] border-ivory shadow-lift sm:block">
                <Img src={who.secondaryImage} alt="" />
              </div>
            )}
          </div>
          <div className="reveal">
            {who.eyebrow && <p className="eyebrow">{who.eyebrow}</p>}
            <h2 className="mt-4 font-display text-display-lg">{who.heading}</h2>
            {who.lead && <p className="mt-6 font-display text-[1.5rem] leading-snug text-maroon">{who.lead}</p>}
            {who.text && <div className="prose-site mt-5 text-ink-soft">{paragraphs(who.text).map((p, i) => <p key={i}>{p}</p>)}</div>}
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="border-y border-line bg-cream">
        <div className="container-x grid md:grid-cols-2">
          {[mission, vision].filter((b) => b.title).map((b, i) => (
            <div key={i} className={`reveal py-14 md:py-20 ${i === 0 ? 'md:pr-14 md:border-r md:border-line' : 'border-t border-line md:border-t-0 md:pl-14'}`}>
              {b.label && <p className="eyebrow">{b.label}</p>}
              <h3 className="mt-4 font-display text-[2rem]">{b.title}</h3>
              <p className="mt-4 text-ink-soft">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pandit Ji profile */}
      {profile.enabled !== false && profile.name && (
        <section className="py-20 md:py-28" id="pandit-ji">
          <div className="container-x grid items-start gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div className="reveal mx-auto w-full max-w-md lg:sticky lg:top-28">
              <div className="relative">
                <div className="absolute -inset-3 rounded-t-full border border-gold/40" aria-hidden="true" />
                <div className="img-frame aspect-[4/5] rounded-t-full"><Img src={profile.image} alt={profile.name} /></div>
              </div>
            </div>
            <div className="reveal">
              {profile.eyebrow && <p className="eyebrow">{profile.eyebrow}</p>}
              <h2 className="mt-4 font-display text-display-lg text-maroon">{profile.name}</h2>
              {profile.role && <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-ink-muted">{profile.role}</p>}
              <div className="prose-site mt-7 text-[1.08rem] text-ink-soft">{paragraphs(profile.bio).map((p, i) => <p key={i}>{p}</p>)}</div>
              {profile.expertise?.length > 0 && (
                <>
                  <p className="mt-10 text-xs font-semibold uppercase tracking-[0.24em] text-saffron-600">Expertise</p>
                  <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {profile.expertise.map((e) => (
                      <li key={e} className="flex gap-3 border-b border-line pb-3 text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-saffron" />{e}</li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/book" className="btn-primary">Book Pandit Ji<ArrowRight className="h-4 w-4" /></Link>
                <Link to="/awards" className="btn-outline">View awards</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Approach */}
      {approach.enabled !== false && approach.items?.length > 0 && (
        <section className="bg-maroon-900 py-20 text-ivory md:py-24">
          <div className="container-x">
            <div className="reveal max-w-2xl">
              {approach.eyebrow && <p className="eyebrow text-gold-light">{approach.eyebrow}</p>}
              <h2 className="mt-4 font-display text-display-lg text-ivory">{approach.heading}</h2>
            </div>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {approach.items.map((it, i) => (
                <div key={i} className="reveal border-t border-ivory/20 pt-6">
                  <LotusMark className="h-6 w-10 text-gold-light" />
                  <h3 className="mt-4 font-display text-2xl text-ivory">{it.title}</h3>
                  <p className="mt-3 text-ivory/70">{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* History */}
      {history.heading && (
        <section className="py-20 md:py-28">
          <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <div className="reveal">
              <SectionHeading title={history.heading} />
              <div className="prose-site mt-6 text-[1.08rem] text-ink-soft">{paragraphs(history.text).map((p, i) => <p key={i}>{p}</p>)}</div>
              <Link to="/gaya-ji-darshan" className="link-underline mt-8">Explore Gaya Ji Darshan<ArrowRight className="h-4 w-4" /></Link>
            </div>
            {history.image && <div className="reveal img-frame aspect-[4/3] shadow-soft"><Img src={history.image} alt="" /></div>}
          </div>
        </section>
      )}

      <ClosingCta />
    </>
  );
}
