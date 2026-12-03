import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Loader2, Search, X } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');

/* ── Buttons ─────────────────────────────────────────── */
const BTN = {
  primary: 'bg-maroon text-white hover:bg-maroon-800',
  secondary: 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50',
  ghost: 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  'danger-ghost': 'text-red-600 hover:bg-red-50',
  whatsapp: 'bg-[#1F7A4D] text-white hover:bg-[#17633D]',
};
export function Button({ variant = 'primary', size = 'md', loading, className, children, icon: Icon, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-8 px-3 text-sm' : size === 'icon' ? 'h-9 w-9' : 'h-10 px-4 text-sm',
        BTN[variant], className,
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

/** Anchor styled as a button (for external links such as WhatsApp, tel: and mailto:). */
export function ButtonLink({ variant = 'secondary', size = 'md', className, children, icon: Icon, ...props }) {
  return (
    <a
      className={cx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition',
        size === 'sm' ? 'h-8 px-3 text-sm' : 'h-10 px-4 text-sm',
        BTN[variant], className,
      )}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </a>
  );
}

/* ── Layout bits ─────────────────────────────────────── */
export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-stone-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, actions, className, bodyClass, children }) {
  return (
    <section className={cx('rounded-lg border border-stone-200 bg-white', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <div>
            {title && <h2 className="font-sans text-[0.95rem] font-semibold text-stone-900">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-stone-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={cx('p-5', bodyClass)}>{children}</div>
    </section>
  );
}

export function EmptyState({ title = 'Nothing here yet', text, action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <Icon className="h-9 w-9 text-stone-300" />
      <p className="mt-3 font-medium text-stone-700">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-stone-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-500" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-saffron" />{label}
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-800">
      <AlertTriangle className="h-6 w-6" />
      <p>{error?.message || 'Something went wrong.'}</p>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>}
    </div>
  );
}

/* ── Form controls ───────────────────────────────────── */
const inputCls = 'block w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/20 disabled:bg-stone-50';

export function Field({ label, hint, error, required, children, className }) {
  const id = useId();
  const child = typeof children === 'function' ? children(id) : children;
  return (
    <div className={className}>
      {label && <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-700">{label}{required && <span className="text-red-500"> *</span>}</label>}
      {child}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-stone-500">{hint}</p> : null}
    </div>
  );
}

export function Input({ label, hint, error, className, required, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} className={className} required={required}>
      {(id) => <input id={id} className={cx(inputCls, error && 'border-red-400')} required={required} {...props} />}
    </Field>
  );
}

export function Textarea({ label, hint, error, className, rows = 4, required, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} className={className} required={required}>
      {(id) => <textarea id={id} rows={rows} className={cx(inputCls, 'resize-y leading-relaxed', error && 'border-red-400')} required={required} {...props} />}
    </Field>
  );
}

export function Select({ label, hint, error, className, children, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(id) => <select id={id} className={cx(inputCls, 'pr-8', error && 'border-red-400')} {...props}>{children}</select>}
    </Field>
  );
}

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-60')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx('relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full transition', checked ? 'bg-emerald-600' : 'bg-stone-300')}
      >
        <span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', checked ? 'left-[18px]' : 'left-0.5')} />
      </button>
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-medium text-stone-800">{label}</span>}
          {description && <span className="block text-xs text-stone-500">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className }) {
  const [v, setV] = useState(value || '');
  const t = useRef();
  useEffect(() => setV(value || ''), [value]);
  return (
    <div className={cx('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
      <input
        type="search"
        value={v}
        placeholder={placeholder}
        onChange={(e) => {
          setV(e.target.value);
          clearTimeout(t.current);
          const next = e.target.value;
          t.current = setTimeout(() => onChange(next), 350);
        }}
        className={cx(inputCls, 'pl-9')}
      />
    </div>
  );
}

/* ── Badges ──────────────────────────────────────────── */
const TONES = {
  gray: 'bg-stone-100 text-stone-700 ring-stone-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
};
export function Badge({ tone = 'gray', children }) {
  return <span className={cx('inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset', TONES[tone])}>{children}</span>;
}

export const ENQUIRY_STATUS = {
  new: { label: 'New', tone: 'blue' },
  contacted: { label: 'Contacted', tone: 'violet' },
  in_progress: { label: 'In Progress', tone: 'amber' },
  completed: { label: 'Completed', tone: 'green' },
};
export const BOOKING_STATUS = {
  pending: { label: 'Pending', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'red' },
  completed: { label: 'Completed', tone: 'blue' },
  cancelled: { label: 'Cancelled', tone: 'gray' },
};
export function StatusBadge({ status, map }) {
  const s = map[status] || { label: status, tone: 'gray' };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

/* ── Pagination ──────────────────────────────────────── */
export function Pagination({ page, pages, total, onPage }) {
  if (pages <= 1) return total ? <p className="px-5 py-3 text-xs text-stone-500">{total} total</p> : null;
  return (
    <div className="flex items-center justify-between border-t border-stone-100 px-5 py-3 text-sm">
      <p className="text-stone-500">Page {page} of {pages} · {total} total</p>
      <div className="flex gap-1">
        <Button variant="secondary" size="icon" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
        <Button variant="secondary" size="icon" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

/* ── Modal & confirm ─────────────────────────────────── */
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  const w = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-stone-900/50 animate-fade" onClick={onClose} />
      <div className={cx('relative flex max-h-[92vh] w-full flex-col rounded-t-xl bg-white shadow-2xl animate-rise sm:rounded-xl', w)}>
        <header className="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-4">
          <h2 className="font-sans text-base font-semibold text-stone-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-stone-100 px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

const ConfirmContext = createContext(null);
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const confirm = useCallback((opts) => new Promise((resolve) => setState({ ...opts, resolve })), []);
  const close = (v) => { state?.resolve(v); setState(null); };
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(state)}
        onClose={() => close(false)}
        title={state?.title || 'Are you sure?'}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" onClick={() => close(false)}>Cancel</Button>
            <Button variant={state?.tone === 'danger' ? 'danger' : 'primary'} onClick={() => close(true)}>{state?.confirmLabel || 'Confirm'}</Button>
          </>
        )}
      >
        <div className="text-sm text-stone-600">{state?.message}</div>
      </Modal>
    </ConfirmContext.Provider>
  );
}
export const useConfirm = () => useContext(ConfirmContext);
