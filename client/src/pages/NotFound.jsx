import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { LotusMark } from '../components/Icons';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <Seo title="Page not found" noindex />
      <LotusMark className="h-10 w-16 text-gold" />
      <h1 className="mt-6 font-display text-display-lg text-maroon">Page not found</h1>
      <p className="mt-3 max-w-md text-ink-soft">The page you are looking for may have moved. Please use the links below.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Go to home</Link>
        <Link to="/contact" className="btn-outline">Contact us</Link>
      </div>
    </section>
  );
}
