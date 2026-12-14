import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { h } from 'vue';

import JtInfiniteScroll from '@/components/JtInfiniteScroll/JtInfiniteScroll.vue';
import type { JtInfiniteScrollLoad } from '@/types';

/** An IntersectionObserver stand-in whose visibility the test sets by hand. */
class FakeObserver {
  static all: FakeObserver[] = [];
  /** Whether the sentinel counts as in view; `observe()` reports it like a real observer. */
  static visible = false;
  targets = new Set<Element>();
  connected = true;
  constructor(
    public callback: IntersectionObserverCallback,
    public options: IntersectionObserverInit = {},
  ) {
    FakeObserver.all.push(this);
  }
  observe(target: Element) {
    this.targets.add(target);
    queueMicrotask(() => this.fire(FakeObserver.visible));
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    this.targets.clear();
    this.connected = false;
  }
  fire(isIntersecting: boolean) {
    if (!this.connected || this.targets.size === 0) return;
    const entries = [...this.targets].map((target) => ({ target, isIntersecting }));
    this.callback(entries as unknown as IntersectionObserverEntry[], this as any);
  }
}

const live = () => FakeObserver.all.filter((o) => o.connected);

beforeEach(() => {
  FakeObserver.all = [];
  FakeObserver.visible = false;
  vi.stubGlobal('IntersectionObserver', FakeObserver);
});
afterEach(() => vi.unstubAllGlobals());

function setup(props: Record<string, unknown> = {}) {
  const loads: JtInfiniteScrollLoad[] = [];
  const wrapper = mount(JtInfiniteScroll, {
    props: { ...props, onLoad: (payload: JtInfiniteScrollLoad) => loads.push(payload) },
    slots: { default: () => h('ul', [h('li', 'Row')]) },
  });
  return { wrapper, loads };
}

async function scrollToEnd(visible = true) {
  FakeObserver.visible = visible;
  live().forEach((o) => o.fire(visible));
  await flushPromises();
}

describe('JtInfiniteScroll', () => {
  it('renders its content and watches the end in the viewport', async () => {
    const { wrapper, loads } = setup();
    await flushPromises();
    expect(wrapper.find('li').text()).toBe('Row');
    expect(live()).toHaveLength(1);
    expect(live()[0].options.root).toBeNull();
    expect(live()[0].options.rootMargin).toBe('0px 0px 200px 0px');
    expect(loads).toHaveLength(0);
  });

  it('emits load when the end comes into view, and shows a spinner until done', async () => {
    const { wrapper, loads } = setup();
    await scrollToEnd();
    expect(loads).toHaveLength(1);
    expect(wrapper.find('.jt-spinner').exists()).toBe(true);

    // Still in view while loading: no second request.
    await scrollToEnd();
    expect(loads).toHaveLength(1);

    FakeObserver.visible = false;
    loads[0].done();
    await flushPromises();
    expect(wrapper.find('.jt-spinner').exists()).toBe(false);
    expect(loads).toHaveLength(1);
  });

  it('loads again right away when the new items still leave the end in view', async () => {
    const { loads } = setup();
    await scrollToEnd();
    loads[0].done('ok');
    await flushPromises();
    expect(loads).toHaveLength(2);
  });

  it("stops after done('empty') and shows the empty text", async () => {
    const { wrapper, loads } = setup({ emptyText: 'That is everyone' });
    await scrollToEnd();
    loads[0].done('empty');
    await flushPromises();
    await scrollToEnd();
    expect(loads).toHaveLength(1);
    expect(wrapper.text()).toContain('That is everyone');
  });

  it("shows the error with a retry button after done('error')", async () => {
    const { wrapper, loads } = setup();
    await scrollToEnd();
    loads[0].done('error');
    await flushPromises();
    expect(wrapper.text()).toContain("Couldn't load more items.");

    await scrollToEnd();
    expect(loads).toHaveLength(1);

    await wrapper.find('button').trigger('click');
    expect(loads).toHaveLength(2);
  });

  it('passes retry to the error slot', async () => {
    const loads: JtInfiniteScrollLoad[] = [];
    const wrapper = mount(JtInfiniteScroll, {
      props: { onLoad: (p: JtInfiniteScrollLoad) => loads.push(p) },
      slots: { error: ({ retry }: any) => h('a', { class: 'again', onClick: retry }, 'Again') },
    });
    await scrollToEnd();
    loads[0].done('error');
    await flushPromises();
    await wrapper.find('.again').trigger('click');
    expect(loads).toHaveLength(2);
  });

  it('scrolls on its own with a height, observing itself as the root', async () => {
    const { wrapper } = setup({ height: 300, distance: 50 });
    await flushPromises();
    expect(wrapper.classes()).toContain('jt-infinite-scroll--box');
    expect(wrapper.attributes('style')).toContain('height: 300px');
    expect(live()[0].options.root).toBe(wrapper.element);
    expect(live()[0].options.rootMargin).toBe('0px 0px 50px 0px');
  });

  it('does nothing while disabled and resumes when enabled', async () => {
    const { wrapper, loads } = setup({ disabled: true });
    await scrollToEnd();
    expect(live()).toHaveLength(0);
    expect(loads).toHaveLength(0);

    await wrapper.setProps({ disabled: false });
    await flushPromises();
    expect(loads).toHaveLength(1);
  });

  it('reset() ignores the pending load and starts over', async () => {
    const { wrapper, loads } = setup();
    await scrollToEnd();
    loads[0].done('empty');
    await flushPromises();

    (wrapper.vm as unknown as { reset: () => void }).reset();
    await flushPromises();
    expect(loads).toHaveLength(2);

    (wrapper.vm as unknown as { reset: () => void }).reset();
    await flushPromises();
    // The done() of a load from before the reset changes nothing.
    loads[1].done('empty');
    await flushPromises();
    expect(wrapper.text()).not.toContain('No more items');
  });

  it('disconnects its observer on unmount and ignores a late done()', async () => {
    const { wrapper, loads } = setup();
    await scrollToEnd();
    wrapper.unmount();
    expect(live()).toHaveLength(0);
    expect(() => loads[0].done()).not.toThrow();
  });

  it('falls back to a Load more button without IntersectionObserver', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { wrapper, loads } = setup();
    await flushPromises();
    const button = wrapper.find('button');
    expect(button.text()).toBe('Load more');
    await button.trigger('click');
    expect(loads).toHaveLength(1);
  });
});
