/* eslint-disable vue/one-component-per-file -- inline test harness components */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent } from 'vue';

import JtLayout from '@/components/JtLayout/JtLayout.vue';
import JtHeader from '@/components/JtHeader/JtHeader.vue';
import JtSidebar from '@/components/JtSidebar/JtSidebar.vue';
import type { JtMenuItem } from '@/types';

describe('JtLayout + JtHeader', () => {
  it('toggles collapsed via the header button and swaps brand \u2192 submark', async () => {
    const Harness = defineComponent({
      components: { JtLayout, JtHeader },
      template: `
        <JtLayout>
          <template #header>
            <JtHeader>
              <template #brand><span class="brand">Brand</span></template>
              <template #submark><span class="submark">B</span></template>
            </JtHeader>
          </template>
          <div>content</div>
        </JtLayout>
      `,
    });

    const wrapper = mount(Harness);
    // Expanded: full brand shown, submark hidden.
    expect(wrapper.find('.brand').exists()).toBe(true);
    expect(wrapper.find('.submark').exists()).toBe(false);

    await wrapper.find('.jt-header__toggle').trigger('click');

    // Collapsed: submark shown, brand hidden.
    expect(wrapper.find('.submark').exists()).toBe(true);
    expect(wrapper.find('.brand').exists()).toBe(false);
  });

  it('supports v-model:collapsed', async () => {
    const wrapper = mount(JtLayout, {
      props: {
        collapsed: false,
        'onUpdate:collapsed': (v: boolean) => wrapper.setProps({ collapsed: v }),
      },
    });
    (wrapper.vm as any).toggle();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:collapsed')?.at(-1)).toEqual([true]);
  });

  it('JtHeader emits update:collapsed when used standalone', async () => {
    const wrapper = mount(JtHeader, { props: { collapsed: false } });
    await wrapper.find('.jt-header__toggle').trigger('click');
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([true]);
  });
});

/** Stubs `matchMedia` with a viewport `width` that `resize()` can change later. */
function stubViewport(width: number) {
  let current = width;
  const queries: { maxWidth: number; listeners: Set<() => void> }[] = [];
  vi.stubGlobal('matchMedia', (query: string) => {
    const maxWidth = Number(/max-width:\s*([\d.]+)px/.exec(query)?.[1] ?? Infinity);
    const entry = { maxWidth, listeners: new Set<() => void>() };
    queries.push(entry);
    return {
      get matches() {
        return current <= entry.maxWidth;
      },
      media: query,
      addEventListener: (_: string, fn: () => void) => entry.listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => entry.listeners.delete(fn),
    };
  });
  return {
    resize(next: number) {
      current = next;
      queries.forEach((entry) => entry.listeners.forEach((fn) => fn()));
    },
  };
}

const items: JtMenuItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Docs', href: '#docs' },
];

const Shell = defineComponent({
  components: { JtLayout, JtHeader, JtSidebar },
  props: { mobileBreakpoint: { type: Number, default: 768 } },
  setup: () => ({ items }),
  template: `
    <JtLayout :mobile-breakpoint="mobileBreakpoint" expand-on-hover>
      <template #header>
        <JtHeader>
          <template #brand><span class="brand">Brand</span></template>
          <template #submark><span class="submark">B</span></template>
        </JtHeader>
      </template>
      <template #sidebar><JtSidebar :items="items" /></template>
      <div>content</div>
    </JtLayout>
  `,
});

describe('JtLayout on narrow screens', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts with the drawer closed and opens it from the header button', async () => {
    stubViewport(390);
    const wrapper = mount(Shell, { attachTo: document.body });
    await wrapper.vm.$nextTick();

    const layout = wrapper.find('.jt-layout');
    const toggle = wrapper.find('.jt-header__toggle');
    expect(layout.classes()).toContain('jt-layout--mobile');
    expect(layout.classes()).not.toContain('jt-layout--drawer-open');
    expect(toggle.attributes('aria-expanded')).toBe('false');

    await toggle.trigger('click');
    expect(layout.classes()).toContain('jt-layout--drawer-open');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    // The drawer shows full labels, never the rail, and the header keeps the full brand.
    expect(wrapper.find('.jt-sidebar').classes()).not.toContain('jt-sidebar--rail');
    expect(wrapper.find('.brand').exists()).toBe(true);
    wrapper.unmount();
  });

  it('closes the drawer from the backdrop, Escape and picking a page', async () => {
    stubViewport(390);
    const wrapper = mount(Shell, { attachTo: document.body });
    await wrapper.vm.$nextTick();
    const layout = wrapper.find('.jt-layout');
    const toggle = wrapper.find('.jt-header__toggle');

    await toggle.trigger('click');
    await wrapper.find('.jt-layout__backdrop').trigger('click');
    expect(layout.classes()).not.toContain('jt-layout--drawer-open');
    expect(wrapper.find('.jt-layout__backdrop').exists()).toBe(false);

    await toggle.trigger('click');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();
    expect(layout.classes()).not.toContain('jt-layout--drawer-open');

    await toggle.trigger('click');
    await wrapper.findAll('.jt-menu__link')[1]!.trigger('click');
    expect(layout.classes()).not.toContain('jt-layout--drawer-open');
    wrapper.unmount();
  });

  it('keeps the collapsed state for wider screens and closes the drawer when resized', async () => {
    const viewport = stubViewport(390);
    const wrapper = mount(Shell, { attachTo: document.body });
    await wrapper.vm.$nextTick();

    await wrapper.find('.jt-header__toggle').trigger('click');
    viewport.resize(1280);
    await wrapper.vm.$nextTick();

    const layout = wrapper.find('.jt-layout');
    expect(layout.classes()).not.toContain('jt-layout--mobile');
    expect(layout.classes()).not.toContain('jt-layout--drawer-open');
    // The tap on a narrow screen opened the drawer; it did not collapse the desktop sidebar.
    expect(wrapper.find('.jt-sidebar').classes()).not.toContain('jt-sidebar--rail');
    wrapper.unmount();
  });

  it('keeps the desktop layout at every width with mobileBreakpoint 0', async () => {
    stubViewport(390);
    const wrapper = mount(Shell, { props: { mobileBreakpoint: 0 }, attachTo: document.body });
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.jt-layout').classes()).not.toContain('jt-layout--mobile');
    await wrapper.find('.jt-header__toggle').trigger('click');
    expect(wrapper.find('.jt-sidebar').classes()).toContain('jt-sidebar--rail');
    wrapper.unmount();
  });
});
