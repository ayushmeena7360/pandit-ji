import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';

const cache = new Map();

/** Clears cached public responses (used after admin edits so changes show immediately). */
export const clearFetchCache = () => cache.clear();

/**
 * Small data-fetching hook with stale-while-revalidate caching for public pages.
 * Returns { data, error, loading, reload, setData }.
 */
export function useFetch(url, { cacheable = true } = {}) {
  const [state, setState] = useState(() => ({
    data: url && cacheable ? cache.get(url) : undefined,
    error: null,
    loading: Boolean(url) && !(cacheable && cache.has(url)),
  }));
  const ctrl = useRef();

  const load = useCallback(async () => {
    if (!url) return;
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setState((s) => ({ ...s, loading: !(cacheable && cache.has(url)), error: null }));
    try {
      const data = await api.get(url, { signal: c.signal });
      if (cacheable) cache.set(url, data);
      setState({ data, error: null, loading: false });
    } catch (error) {
      if (error.name === 'AbortError') return;
      setState((s) => ({ ...s, error, loading: false }));
    }
  }, [url, cacheable]);

  useEffect(() => {
    if (url && cacheable && cache.has(url)) setState({ data: cache.get(url), error: null, loading: false });
    load();
    return () => ctrl.current?.abort();
  }, [load, url, cacheable]);

  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  return { ...state, reload: load, setData };
}
