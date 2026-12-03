import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Img from './Img';

/** Inner-page header: breadcrumb, eyebrow, title, intro and an optional arched image. */
export default function PageHero({ eyebrow, title, text, image, crumbs = [], children }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-cream">
      <div className={`container-x grid items-center gap-10 py-14 md:py-20 ${image ? 'lg:grid-cols-[1.15fr_0.85fr]' : ''}`}>
        <div className="animate-rise">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
            <Link to="/" className="hover:text-maroon">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5" />
                {c.to ? <Link to={c.to} className="hover:text-maroon">{c.label}</Link> : <span className="text-ink-soft">{c.label}</span>}
              </span>
            ))}
          </nav>
          {eyebrow && <p className="eyebrow font-deva normal-case tracking-[0.12em]">{eyebrow}</p>}
          <h1 className="mt-4 max-w-3xl text-balance font-display text-display-xl text-maroon">{title}</h1>
          {text && <p className="lede mt-6 max-w-2xl">{text}</p>}
          {children}
        </div>
        {image && (
          <div className="relative mx-auto hidden w-full max-w-sm animate-fade lg:block">
            <div className="absolute -inset-3 rounded-t-full border border-gold/40" aria-hidden="true" />
            <div className="img-frame aspect-[4/5] rounded-t-full">
              <Img src={image} alt="" priority />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
