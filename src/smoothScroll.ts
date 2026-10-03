// Eases mouse-wheel scrolling so the page glides instead of jumping a notch at a time.
// Trackpads, touch and keyboard already scroll smoothly and are left to the browser.
export function initSmoothScroll(): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return () => {};
  let target = scrollY;
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const tick = () => {
    const diff = target - scrollY;
    if (Math.abs(diff) < 0.5) return stop();
    window.scrollTo({ top: scrollY + diff * 0.14, behavior: 'instant' as ScrollBehavior });
    raf = requestAnimationFrame(tick);
  };
  const onWheel = (e: WheelEvent) => {
    // small deltas come from trackpads; pinch-zoom sets ctrlKey; nested scrollers keep native scrolling
    if (e.ctrlKey || e.deltaMode !== 0 || Math.abs(e.deltaY) < 50 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return stop();
    if ((e.target as HTMLElement).closest('.terminal')) return;
    e.preventDefault();
    if (!raf) target = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    target = Math.max(0, Math.min(max, target + e.deltaY));
    if (!raf) raf = requestAnimationFrame(tick);
  };
  // anything else that scrolls (links, keys, dragging the scrollbar) takes over immediately
  const cancel = () => stop();
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', cancel);
  window.addEventListener('pointerdown', cancel);
  window.addEventListener('touchstart', cancel, { passive: true });
  return () => {
    stop();
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', cancel);
    window.removeEventListener('pointerdown', cancel);
    window.removeEventListener('touchstart', cancel);
  };
}
