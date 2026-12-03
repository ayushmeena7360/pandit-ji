import { useSite } from '../context/SiteContext';
import { WhatsAppIcon } from './Icons';

export default function WhatsAppFloat() {
  const { whatsapp } = useSite();
  const href = whatsapp();
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Pandit Ji on WhatsApp"
      className="group fixed bottom-5 right-5 z-30 flex items-center gap-3 rounded-full bg-[#1F7A4D] p-3.5 text-white shadow-lift transition hover:bg-[#17633D] sm:bottom-7 sm:right-7"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[10rem] group-hover:pr-2 sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
