/**
 * Smooth scroll to an element that always arrives.
 *
 * The browser's native smooth scroll (CSS `scroll-behavior: smooth`,
 * `scrollIntoView({ behavior: "smooth" })`) is cut short when the layout shifts
 * during the trip, which happens a lot here (sections animate in, images load):
 * long jumps used to stop halfway. This one re-aims at the element every frame,
 * honours its scroll-margin-top and the page's scroll-padding-top (sticky
 * header), and hands control back as soon as the visitor scrolls themselves.
 */
let cancelCurrent: (() => void) | null = null;

function targetTop(el: HTMLElement) {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const top = el.getBoundingClientRect().top + window.scrollY - margin - pad;
  return Math.max(0, Math.min(max, top));
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function scrollToElement(el: HTMLElement, opts: { instant?: boolean } = {}) {
  cancelCurrent?.();
  const jump = (top: number) => window.scrollTo({ top, behavior: "instant" });

  if (opts.instant) {
    jump(targetTop(el));
    return;
  }

  const start = window.scrollY;
  const distance = Math.abs(targetTop(el) - start);
  const duration = Math.min(1300, Math.max(450, distance / 3));
  const t0 = performance.now();
  let raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
    if (cancelCurrent === stop) cancelCurrent = null;
  };
  cancelCurrent = stop;
  // the visitor takes over: stop driving the page
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);

  const frame = (now: number) => {
    const p = Math.min(1, (now - t0) / duration);
    const target = targetTop(el); // re-aim: the element may have moved
    jump(start + (target - start) * easeInOut(p));
    if (p < 1) raf = requestAnimationFrame(frame);
    else stop();
  };
  raf = requestAnimationFrame(frame);
}
