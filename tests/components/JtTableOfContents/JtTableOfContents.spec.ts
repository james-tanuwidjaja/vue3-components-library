import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

import JtTableOfContents from '@/components/JtTableOfContents/JtTableOfContents.vue';

let wrapper: VueWrapper<any>;
let area: HTMLElement;
/** Distance of each heading from the top of the scroll area. */
let tops: Record<string, number>;

beforeEach(() => {
  area = document.createElement('div');
  area.innerHTML = `<h2>Install it</h2><h3 data-toc-label="With npm">With npm New</h3><h2 id="use">Use it</h2>`;
  document.body.append(area);
  tops = { 'install-it': 0, 'with-npm': 400, use: 800 };
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return { top: tops[this.id] ?? 0 } as DOMRect;
  });
  vi.stubGlobal('requestAnimationFrame', (cb: () => void) => {
    queueMicrotask(cb);
    return 1;
  });
});
afterEach(() => {
  wrapper?.unmount();
  area.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

const make = (props: Record<string, unknown> = {}) =>
  (wrapper = mount(JtTableOfContents as any, {
    props: { container: area, ...props },
    attachTo: document.body,
  }));
const links = () => wrapper.findAll('a');
const active = () => wrapper.find('[aria-current="location"]').text();
async function scrollBy(px: number): Promise<void> {
  for (const id in tops) tops[id] -= px;
  document.dispatchEvent(new Event('scroll'));
  await flushPromises();
}

describe('JtTableOfContents', () => {
  it('lists the headings of the container and gives them ids', async () => {
    make();
    await flushPromises();
    expect(links().map((a) => [a.text(), a.attributes('href')])).toEqual([
      ['Install it', '#install-it'],
      ['With npm', '#with-npm'],
      ['Use it', '#use'],
    ]);
    expect(links()[1].attributes('style')).toContain('--_level: 1');
    expect(wrapper.find('nav').text()).toContain('On this page');
  });

  it('indents a heading only under a bigger one', async () => {
    area.innerHTML = '<h3>Example</h3><h2>API</h2><h4>Props</h4>';
    make({ headings: 'h2, h3, h4' });
    await flushPromises();
    expect(links().map((a) => a.attributes('style'))).toEqual([
      expect.stringContaining('--_level: 0'),
      expect.stringContaining('--_level: 0'),
      expect.stringContaining('--_level: 1'),
    ]);
  });

  it('follows the content when headings are added', async () => {
    make();
    await flushPromises();
    area.insertAdjacentHTML('beforeend', '<h2>Use it</h2>');
    await flushPromises();
    await flushPromises();
    expect(links()).toHaveLength(4);
  });

  it('marks the section in view while scrolling', async () => {
    make();
    await flushPromises();
    expect(active()).toBe('Install it');
    await scrollBy(350);
    expect(active()).toBe('With npm');
    await scrollBy(400);
    expect(active()).toBe('Use it');
    expect(wrapper.emitted('update:active')?.at(-1)).toEqual(['use']);
  });

  it('scrolls to a clicked section, focuses it and sets the hash', async () => {
    window.history.replaceState({ position: 3 }, '', '/');
    make();
    await flushPromises();
    await links()[2].trigger('click');
    const target = document.getElementById('use')!;
    expect(target.scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(target);
    expect(window.location.hash).toBe('#use');
    expect(window.history.state).toEqual({ position: 3 });
    // Still marked during the scroll, though it hasn't reached the top.
    await scrollBy(100);
    expect(active()).toBe('Use it');
  });

  it('takes its own items, and renders nothing without any', async () => {
    make({ container: undefined, items: [{ id: 'use', label: 'Usage' }] });
    await flushPromises();
    expect(links().map((a) => a.text())).toEqual(['Usage']);
    await wrapper.setProps({ items: [] });
    expect(wrapper.find('nav').exists()).toBe(false);
  });
});
