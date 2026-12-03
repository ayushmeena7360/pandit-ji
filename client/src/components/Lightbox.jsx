import { useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

/** Fullscreen image viewer. items: [{ src, title, text }] */
export default function Lightbox({ items, index, onClose, onIndex }) {
  const item = items[index];
  const go = useCallback((d) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [go, onClose]);

  if (!item) return null;
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink/95 animate-fade" role="dialog" aria-modal="true" aria-label={item.title || 'Image'}>
      <div className="flex items-center justify-between p-4 text-ivory/80">
        <span className="text-sm">{index + 1} / {items.length}</span>
        <button type="button" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center hover:text-ivory" aria-label="Close"><X className="h-6 w-6" /></button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4 pb-4" onClick={onClose}>
        <img src={item.src} alt={item.title || ''} className="max-h-[78vh] max-w-full object-contain shadow-lift" onClick={(e) => e.stopPropagation()} />
        {items.length > 1 && (
          <>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 sm:left-6" aria-label="Previous"><ChevronLeft className="h-6 w-6" /></button>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 sm:right-6" aria-label="Next"><ChevronRight className="h-6 w-6" /></button>
          </>
        )}
      </div>
      {(item.title || item.text) && (
        <div className="px-6 pb-8 text-center">
          {item.title && <p className="font-display text-2xl text-ivory">{item.title}</p>}
          {item.text && <p className="mt-1 text-sm text-ivory/70">{item.text}</p>}
        </div>
      )}
    </div>
  );
}
