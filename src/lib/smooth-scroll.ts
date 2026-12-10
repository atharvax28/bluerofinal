/* Smooth, inertial wheel/trackpad scrolling (Lenis). It runs on the browser's own scroll position, so the sticky hero,
   its CSS scroll timeline and every anchor link keep working unchanged. Loaded once the page is idle so it never delays
   the first paint. Lenis honours prefers-reduced-motion itself (smoothing off) and leaves touch screens on native scroll. */
export function startSmoothScroll(): void {
  const go = () => {
    void Promise.all([import("lenis"), import("lenis/dist/lenis.css")]).then(([{ default: Lenis }]) => {
      // nested: lists inside the page keep their own wheel scroll. stop on navigate: leftover glide must not move the next page
      new Lenis({ autoRaf: true, allowNestedScroll: true, stopInertiaOnNavigate: true });
    });
  };
  const idle: typeof window.requestIdleCallback | undefined = window.requestIdleCallback; // missing on Safari
  if (idle) idle(go, { timeout: 2000 });
  else window.setTimeout(go, 800);
}
