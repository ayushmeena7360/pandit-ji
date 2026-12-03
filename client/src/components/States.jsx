import { AlertTriangle, Loader2 } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-saffron" role="status" aria-label="Loading">
      <Spinner className="h-7 w-7" />
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="container-x flex min-h-[40vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-saffron" />
      <p className="max-w-md text-ink-soft">{error?.message || 'Something went wrong while loading this page.'}</p>
      {onRetry && <button type="button" onClick={onRetry} className="btn-outline">Try again</button>}
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-sm bg-sand/70 ${className}`} />;
}
