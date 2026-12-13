import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { h } from 'vue';

import JtActionMenu from '@/components/JtActionMenu/JtActionMenu.vue';
import JtActionMenuItem from '@/components/JtActionMenuItem/JtActionMenuItem.vue';
import type { JtActionMenuAction } from '@/types';

const actions: JtActionMenuAction[] = [
  { value: 'edit', label: 'Edit' },
  { value: 'copy', label: 'Duplicate', disabled: true },
  { divider: true },
  { value: 'delete', label: 'Delete', color: 'danger' },
];

const menuItems = () => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];

async function openMenu(wrapper: ReturnType<typeof mount>) {
  await wrapper.find('.jt-action-menu__trigger').trigger('click');
  await flushPromises();
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('JtActionMenu', () => {
  it('renders a labelled trigger with closed menu state', () => {
    const wrapper = mount(JtActionMenu, { props: { items: actions, label: 'Row actions' } });
    const trigger = wrapper.find('.jt-action-menu__trigger');
    expect(trigger.attributes('aria-label')).toBe('Row actions');
    expect(trigger.attributes('aria-haspopup')).toBe('menu');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });

  it('opens on click, lists the actions and focuses the first enabled one', async () => {
    const wrapper = mount(JtActionMenu, { props: { items: actions }, attachTo: document.body });
    await openMenu(wrapper);

    expect(wrapper.find('.jt-action-menu__trigger').attributes('aria-expanded')).toBe('true');
    expect(menuItems().map((el) => el.textContent?.trim())).toEqual([
      'Edit',
      'Duplicate',
      'Delete',
    ]);
    expect(document.querySelectorAll('[role="separator"]')).toHaveLength(1);
    expect(document.activeElement).toBe(menuItems()[0]);
    expect(menuItems()[1]!.hasAttribute('disabled')).toBe(true);
    expect(menuItems()[2]!.classList).toContain('jt-action-menu__item--danger');
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true]);
    wrapper.unmount();
  });

  it('emits select with the original action, calls onSelect and closes', async () => {
    const onSelect = vi.fn();
    const items: JtActionMenuAction[] = [{ value: 'edit', label: 'Edit', onSelect, rowId: 7 }];
    const wrapper = mount(JtActionMenu, { props: { items }, attachTo: document.body });
    await openMenu(wrapper);

    menuItems()[0]!.click();
    await flushPromises();

    expect(onSelect).toHaveBeenCalledWith(items[0]);
    expect(wrapper.emitted('select')?.[0]).toEqual([items[0]]);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(wrapper.find('.jt-action-menu__trigger').element);
    wrapper.unmount();
  });

  it('ignores clicks on disabled actions', async () => {
    const wrapper = mount(JtActionMenu, { props: { items: actions }, attachTo: document.body });
    await openMenu(wrapper);
    menuItems()[1]!.click();
    expect(wrapper.emitted('select')).toBeUndefined();
    wrapper.unmount();
  });

  it('moves focus with the arrow keys, skipping disabled actions, and closes on Escape', async () => {
    const wrapper = mount(JtActionMenu, { props: { items: actions }, attachTo: document.body });
    await openMenu(wrapper);
    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    const key = (k: string) => menu.dispatchEvent(new KeyboardEvent('keydown', { key: k }));

    key('ArrowDown');
    expect(document.activeElement?.textContent?.trim()).toBe('Delete');
    key('ArrowDown');
    expect(document.activeElement?.textContent?.trim()).toBe('Edit');
    key('ArrowUp');
    expect(document.activeElement?.textContent?.trim()).toBe('Delete');
    key('Home');
    expect(document.activeElement?.textContent?.trim()).toBe('Edit');

    key('Escape');
    await flushPromises();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(wrapper.find('.jt-action-menu__trigger').element);
    wrapper.unmount();
  });

  it('opens with ArrowUp on the trigger and focuses the last action', async () => {
    const wrapper = mount(JtActionMenu, { props: { items: actions }, attachTo: document.body });
    await wrapper.find('.jt-action-menu__trigger').trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    expect(document.activeElement?.textContent?.trim()).toBe('Delete');
    wrapper.unmount();
  });

  it('drops hidden actions and the dividers left at the edges or doubled', async () => {
    const items: JtActionMenuAction[] = [
      { divider: true },
      { value: 'a', label: 'A' },
      { divider: true },
      { value: 'b', label: 'B', hidden: true },
      { divider: true },
      { value: 'c', label: 'C' },
      { divider: true },
    ];
    const wrapper = mount(JtActionMenu, { props: { items }, attachTo: document.body });
    await openMenu(wrapper);
    expect(menuItems().map((el) => el.textContent?.trim())).toEqual(['A', 'C']);
    expect(document.querySelectorAll('[role="separator"]')).toHaveLength(1);
    wrapper.unmount();
  });

  it('disables the trigger when every action is hidden', () => {
    const wrapper = mount(JtActionMenu, {
      props: { items: [{ label: 'Delete', hidden: true }] },
    });
    expect(wrapper.find('.jt-action-menu__trigger').attributes('disabled')).toBeDefined();
  });

  it('applies the size class to the trigger', () => {
    const wrapper = mount(JtActionMenu, { props: { items: actions, size: 'sm' } });
    expect(wrapper.find('.jt-action-menu__trigger').classes()).toContain(
      'jt-action-menu__trigger--sm',
    );
  });

  it('takes JtActionMenuItem children after the items', async () => {
    const onClick = vi.fn();
    const wrapper = mount(JtActionMenu, {
      props: { items: [{ value: 'edit', label: 'Edit' }] },
      slots: {
        default: () => [
          h(JtActionMenuItem, { divider: true }),
          h(JtActionMenuItem, { value: 'archive', label: 'Archive', onClick }),
        ],
      },
      attachTo: document.body,
    });
    await openMenu(wrapper);
    expect(menuItems().map((el) => el.textContent?.trim())).toEqual(['Edit', 'Archive']);

    menuItems()[1]!.click();
    await flushPromises();
    expect(onClick).toHaveBeenCalledOnce();
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({
      value: 'archive',
      label: 'Archive',
    });
    expect(document.querySelector('[role="menu"]')).toBeNull();
    wrapper.unmount();
  });

  it('uses a custom trigger from the trigger slot', async () => {
    const wrapper = mount(JtActionMenu, {
      props: { items: actions },
      slots: {
        trigger: `<template #trigger="{ attrs }"><button class="custom" v-bind="attrs">More</button></template>`,
      },
      attachTo: document.body,
    });
    expect(wrapper.find('.jt-action-menu__trigger').exists()).toBe(false);
    await wrapper.find('.custom').trigger('click');
    await flushPromises();
    expect(wrapper.find('.custom').attributes('aria-expanded')).toBe('true');
    expect(menuItems()).toHaveLength(3);
    wrapper.unmount();
  });

  it('renders action content through the item slot', async () => {
    const wrapper = mount(JtActionMenu, {
      props: { items: [{ value: 'edit', label: 'Edit' }] },
      slots: { item: `<template #item="{ action }"><b>{{ action.label }}!</b></template>` },
      attachTo: document.body,
    });
    await openMenu(wrapper);
    expect(menuItems()[0]!.querySelector('b')?.textContent).toBe('Edit!');
    wrapper.unmount();
  });
});
