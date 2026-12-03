import { useEffect } from 'react';

/**
 * Adds `is-visible` to `.reveal` elements as they scroll into view.
 * Mounted once in the public layout; a MutationObserver picks up sections rendered later.
 */
export function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      const show = () => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      show();
      const mo = new MutationObserver(show);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );
    const scan = () => document.querySelectorAll('.reveal:not(.is-visible):not([data-observed])').forEach((el) => {
      el.setAttribute('data-observed', '');
      io.observe(el);
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); io.disconnect(); };
  }, []);
}
