import { nextTick } from 'vue';
import type { Router } from 'vue-router';

/**
 * Scroll handling for the docs. `JtLayout` pins the page to the viewport and scrolls its main
 * area instead of the window, so the router's own `scrollBehavior` (which scrolls the window)
 * has no effect. This scrolls `.jt-layout__main` instead:
 *
 * - a new page starts at the top;
 * - a link with a hash scrolls to that element;
 * - Back and Forward return to where you were on that page.
 */
export function installMainScroll(router: Router): void {
  // The site's own layout: the first one. The example apps (docs/examples/<app>/) nest a
  // JtLayout of their own, whose main area must not count as the page's scroll position.
  const main = () => document.querySelector<HTMLElement>('.jt-layout__main');
  // vue-router numbers each history entry in `history.state.position`.
  const entry = (): number | undefined => window.history.state?.position;

  const saved = new Map<number, number>();
  let fromHistory = false;
  let navigating = false;

  // Called for Back and Forward only, before the router starts that navigation. (A `popstate`
  // listener of our own can run after the navigation has already finished.)
  router.options.history.listen((_to, _from, info) => {
    if (info.type === 'pop') fromHistory = true;
  });

  // Remember the scroll position of the current entry, except while a page is being swapped,
  // when the scroll events belong to the old page. Listened to on the document (scroll events
  // don't bubble, but they can be captured) because the layout isn't mounted yet when the
  // first route resolves.
  document.addEventListener(
    'scroll',
    (event) => {
      const key = entry();
      const el = event.target;
      if (navigating || key === undefined || !(el instanceof HTMLElement)) return;
      if (el === main()) saved.set(key, el.scrollTop);
    },
    { capture: true, passive: true },
  );

  router.beforeEach(() => {
    navigating = true;
  });

  router.afterEach(async (to, from, failure) => {
    if (failure) {
      navigating = false;
      fromHistory = false;
      return;
    }
    await nextTick();
    const el = main();
    const restore = fromHistory ? saved.get(entry() ?? -1) : undefined;
    fromHistory = false;

    if (el) {
      if (restore !== undefined) {
        await scrollWhenTall(el, restore);
      } else if (to.hash) {
        document.getElementById(decodeURIComponent(to.hash.slice(1)))?.scrollIntoView();
      } else if (to.path !== from.path) {
        el.scrollTo({ top: 0 });
      }
    }
    // Let the scroll events of the swap settle before recording again.
    requestAnimationFrame(() => {
      navigating = false;
    });
  });
}

/**
 * Scrolls `el` to `top` once the page has grown tall enough: examples and code blocks can render
 * a few frames after the route, and an early scroll would stop short. Gives up after ~1 s.
 */
async function scrollWhenTall(el: HTMLElement, top: number): Promise<void> {
  for (let frame = 0; frame < 60; frame++) {
    if (el.scrollHeight - el.clientHeight >= top) break;
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  el.scrollTo({ top });
}
