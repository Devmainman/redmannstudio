import { useEffect, useRef, useState, useCallback } from 'react';
import { api } from './api.js';

/** Fetch helper: const { data, loading, error, reload } = useApi('/projects') */
export function useApi(path, { auth = false, skip = false } = {}) {
  const [state, setState] = useState({ data: null, loading: !skip, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (skip || !path) return;
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path, { auth })
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => alive && setState({ data: null, loading: false, error }));
    return () => {
      alive = false;
    };
  }, [path, auth, skip, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) };
}

/** Sets <title> and meta description for each page */
export function useMeta(title, description) {
  useEffect(() => {
    const full = title ? `${title} · REDmann Studios` : 'REDmann Studios — Photography & Cinematography in Lagos';
    document.title = full;
    const set = (selector, attr, value) => {
      if (!value) return;
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        const [k, v] = selector.match(/\[(.+?)="(.+?)"\]/).slice(1);
        el.setAttribute(k, v);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', full);
    set('meta[property="og:description"]', 'content', description);
  }, [title, description]);
}

/** Adds the "in" class when the element scrolls into view */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
