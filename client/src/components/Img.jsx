import { useState } from 'react';

/** Lazy-loaded image that fades in once decoded. Pass `priority` for above-the-fold images. */
export default function Img({ src, alt = '', className = '', priority = false, ...rest }) {
  const [loaded, setLoaded] = useState(false);
  if (!src) return <div className={`bg-sand ${className}`} aria-hidden="true" />;
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchpriority={priority ? 'high' : undefined}
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      {...rest}
    />
  );
}
