// Several overlays can lock the page at once (a drawer opened from another one); the page
// scrolls again only when the last of them lets go.
let locks = 0;
let saved: { overflow: string; paddingRight: string } | null = null;

/**
 * Stops the page behind an overlay from scrolling. Pads the body by the scrollbar's width so
 * the content doesn't shift. Returns the function that releases this lock; calling it more
 * than once does nothing.
 */
export function lockScroll(): () => void {
  if (typeof document === 'undefined') return () => {};

  if (locks === 0) {
    const { body, documentElement } = document;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.overflow = 'hidden';
    // clientWidth is 0 where there is no layout (server-side DOMs, tests): no scrollbar to measure.
    if (documentElement.clientWidth > 0 && scrollbar > 0) {
      const current = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${current + scrollbar}px`;
    }
  }
  locks++;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks--;
    if (locks === 0 && saved) {
      document.body.style.overflow = saved.overflow;
      document.body.style.paddingRight = saved.paddingRight;
      saved = null;
    }
  };
}

/** Whether any scroll lock is active. */
export function isScrollLocked(): boolean {
  return locks > 0;
}
