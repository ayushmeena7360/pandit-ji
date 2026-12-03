import { useId } from 'react';

/** Labelled input/textarea/select with inline error message. */
export default function FormField({ label, error, as = 'input', hint, required, children, className = '', ...props }) {
  const id = useId();
  const Tag = as;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}{required && <span className="text-saffron-600"> *</span>}
      </label>
      <Tag
        id={id}
        className={`field-input ${as === 'textarea' ? 'min-h-[120px] resize-y' : ''} ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        required={required}
        {...props}
      >
        {children}
      </Tag>
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-ink-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}

/** Hidden field bots tend to fill in; the API rejects submissions where it is not empty. */
export function Honeypot({ value, onChange }) {
  return (
    <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
      <label>Website<input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={onChange} /></label>
    </div>
  );
}
