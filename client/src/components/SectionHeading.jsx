export default function SectionHeading({ eyebrow, title, text, align = 'left', as: Tag = 'h2', className = '' }) {
  const center = align === 'center';
  return (
    <div className={`${center ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
      {eyebrow && <p className={`eyebrow ${center ? 'eyebrow-center justify-center' : ''}`}>{eyebrow}</p>}
      {title && <Tag className="mt-4 text-balance font-display text-display-lg">{title}</Tag>}
      {text && <p className="lede mt-4 text-pretty">{text}</p>}
    </div>
  );
}
