import { describe, it, expect, afterEach } from 'vitest';

import { isScrollLocked, lockScroll } from '@/utils/scroll-lock.util';

afterEach(() => {
  document.body.removeAttribute('style');
});

describe('lockScroll', () => {
  it('hides the body overflow and restores what was there', () => {
    document.body.style.overflow = 'scroll';
    const release = lockScroll();
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked()).toBe(true);
    release();
    expect(document.body.style.overflow).toBe('scroll');
    expect(isScrollLocked()).toBe(false);
  });

  it('keeps the page locked until the last lock is released', () => {
    const first = lockScroll();
    const second = lockScroll();
    first();
    first();
    expect(document.body.style.overflow).toBe('hidden');
    second();
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked()).toBe(false);
  });

  it('pads the body by the scrollbar width so the page does not shift', () => {
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: window.innerWidth - 15,
    });
    const release = lockScroll();
    expect(document.body.style.paddingRight).toBe('15px');
    release();
    expect(document.body.style.paddingRight).toBe('');
    // Drop the own property so the prototype's getter is used again.
    delete (document.documentElement as unknown as Record<string, unknown>).clientWidth;
  });
});
