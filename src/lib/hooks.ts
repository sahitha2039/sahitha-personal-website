import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const query = (q: string) => (cb: () => void) => { const m = matchMedia(q); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
export const useMedia = (q: string) => useSyncExternalStore(query(q), () => matchMedia(q).matches);
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');

export function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, set] = useState({ w: 0, h: 0 });
  const [el, setEl] = useState<HTMLElement | null>(null);
  // Follow the element itself: panels unmount and return during the finale.
  useLayoutEffect(() => { if (ref.current !== el) setEl(ref.current); });
  useLayoutEffect(() => {
    if (!el) { set({ w: 0, h: 0 }); return; }
    const read = () => set((s) => (s.w === el.offsetWidth && s.h === el.offsetHeight ? s : { w: el.offsetWidth, h: el.offsetHeight }));
    read();
    const ro = new ResizeObserver(read); ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return size;
}

/** Hash routes give Quick Travel real links and a working browser Back button. */
export function useRoute() {
  const read = () => location.hash.replace(/^#\/?/, '');
  const [route, set] = useState(read);
  useEffect(() => {
    const on = () => set(read());
    addEventListener('hashchange', on); addEventListener('popstate', on);
    return () => { removeEventListener('hashchange', on); removeEventListener('popstate', on); };
  }, []);
  const go = (r: string) => { history.pushState(null, '', r ? `#/${r}` : location.pathname + location.search); set(r); };
  return [route, go] as const;
}
