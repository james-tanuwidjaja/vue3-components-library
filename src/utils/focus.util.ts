const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

/**
 * The elements inside `root` that Tab can reach, in DOM order. Skips `tabindex="-1"` and
 * elements hidden with `hidden`, `display: none` or `visibility: hidden` on themselves.
 */
export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((element) => {
    if (element.tabIndex < 0 || element.hidden || element.closest('[inert]')) return false;
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

/**
 * Keeps Tab and Shift+Tab inside `root`: from the last focusable element Tab goes to the first,
 * and back. Call it from a `keydown` handler; returns whether it moved focus.
 */
export function trapTabKey(event: KeyboardEvent, root: HTMLElement): boolean {
  if (event.key !== 'Tab') return false;
  const focusable = getFocusableElements(root);
  const active = document.activeElement as HTMLElement | null;

  if (focusable.length === 0) {
    event.preventDefault();
    root.focus();
    return true;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const inside = !!active && root.contains(active);
  if (event.shiftKey && (!inside || active === first || active === root)) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}
