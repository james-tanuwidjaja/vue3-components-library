import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtSortableList from '@/components/JtSortableList/JtSortableList.vue';

const steps = () => [
  { id: 'a', title: 'Requester' },
  { id: 'b', title: 'Manager' },
  { id: 'c', title: 'Finance' },
];

let wrapper: VueWrapper | undefined;
afterEach(() => wrapper?.unmount());

const titles = (w: VueWrapper) => w.findAll('.jt-sortable__content').map((el) => el.text());

/** Gives each item a 40 px tall box, stacked from the top, so pointer moves can be placed. */
function stubRects(w: VueWrapper): void {
  w.findAll('.jt-sortable__item').forEach((li) => {
    const el = li.element as HTMLElement;
    el.getBoundingClientRect = () => {
      const index = Array.from(el.parentElement!.children).indexOf(el);
      return {
        top: index * 40,
        height: 40,
        bottom: index * 40 + 40,
        left: 0,
        right: 200,
        width: 200,
        x: 0,
        y: index * 40,
        toJSON: () => ({}),
      };
    };
  });
}

describe('JtSortableList', () => {
  it('renders the items in order with labelled grips', () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps(), label: 'Approval steps' } });
    expect(titles(wrapper)).toEqual(['Requester', 'Manager', 'Finance']);
    expect(wrapper.find('ol').attributes('aria-label')).toBe('Approval steps');
    expect(wrapper.find('.jt-sortable__handle').attributes('aria-label')).toBe(
      'Move Requester, 1 of 3',
    );
  });

  it('renders the item slot with the item and its index', () => {
    wrapper = mount(JtSortableList, {
      props: { modelValue: steps() },
      slots: {
        item: `<template #item="{ item, index }">{{ index + 1 }}. {{ item.title }}</template>`,
      },
    });
    expect(titles(wrapper)[1]).toBe('2. Manager');
  });

  it('moves an item with the keyboard and emits the new order once on drop', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps() }, attachTo: document.body });
    const grip = wrapper.find('.jt-sortable__handle');
    await grip.trigger('keydown', { key: ' ' });
    expect(grip.attributes('aria-pressed')).toBe('true');
    expect(wrapper.find('.jt-sortable__status').text()).toContain('Requester picked up');

    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: 'ArrowDown' });
    expect(titles(wrapper)).toEqual(['Manager', 'Requester', 'Finance']);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    // The moved item's grip keeps focus, so the next key goes to it.
    await nextTick();
    const moved = wrapper.findAll('.jt-sortable__handle')[1];
    expect(document.activeElement).toBe(moved.element);
    await moved.trigger('keydown', { key: ' ' });
    expect(
      (wrapper.emitted('update:modelValue')![0][0] as { id: string }[]).map((s) => s.id),
    ).toEqual(['b', 'a', 'c']);
    expect(wrapper.emitted('move')).toEqual([[{ item: steps()[0], from: 0, to: 1 }]]);
  });

  it('Home and End move to the ends', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps() }, attachTo: document.body });
    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: 'Enter' });
    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: 'End' });
    expect(titles(wrapper)).toEqual(['Manager', 'Finance', 'Requester']);
  });

  it('Escape puts the item back without emitting', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps() }, attachTo: document.body });
    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: ' ' });
    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: 'ArrowDown' });
    await wrapper.findAll('.jt-sortable__handle')[1].trigger('keydown', { key: 'Escape' });
    expect(titles(wrapper)).toEqual(['Requester', 'Manager', 'Finance']);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.find('.jt-sortable__status').text()).toContain('put back');
  });

  it('does not emit when an item is dropped where it was', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps() } });
    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: ' ' });
    await wrapper.find('.jt-sortable__handle').trigger('keydown', { key: ' ' });
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('reorders by dragging a grip with the pointer', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps() } });
    stubRects(wrapper);
    const list = wrapper.find('ol');
    await wrapper
      .find('.jt-sortable__handle')
      .trigger('pointerdown', { button: 0, pointerId: 1, clientX: 10, clientY: 20 });
    // A tiny move is still a click, not a drag.
    await list.trigger('pointermove', { pointerId: 1, clientX: 11, clientY: 21 });
    expect(wrapper.find('.jt-sortable__item--lifted').exists()).toBe(false);
    // Below the middle of the third item.
    await list.trigger('pointermove', { pointerId: 1, clientX: 10, clientY: 105 });
    expect(wrapper.find('.jt-sortable__item--lifted').exists()).toBe(true);
    stubRects(wrapper);
    await list.trigger('pointerup', { pointerId: 1 });
    expect(wrapper.emitted('move')).toEqual([[{ item: steps()[0], from: 0, to: 2 }]]);
    expect(wrapper.find('.jt-sortable__item--lifted').exists()).toBe(false);
  });

  it('with handle false the whole card is focusable and moves', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps(), handle: false } });
    expect(wrapper.find('.jt-sortable__handle').exists()).toBe(false);
    const first = wrapper.find('.jt-sortable__item');
    expect(first.attributes('tabindex')).toBe('0');
    await first.trigger('keydown', { key: ' ' });
    await wrapper.find('.jt-sortable__item').trigger('keydown', { key: 'ArrowDown' });
    await wrapper.findAll('.jt-sortable__item')[1].trigger('keydown', { key: ' ' });
    expect(wrapper.emitted('move')).toEqual([[{ item: steps()[0], from: 0, to: 1 }]]);
  });

  it('disabled turns the grips off', async () => {
    wrapper = mount(JtSortableList, { props: { modelValue: steps(), disabled: true } });
    const grip = wrapper.find('.jt-sortable__handle');
    expect(grip.attributes('disabled')).toBeDefined();
    await grip.trigger('keydown', { key: ' ' });
    expect(grip.attributes('aria-pressed')).toBe('false');
  });

  it('takes keys and titles from functions, and plain values', () => {
    wrapper = mount(JtSortableList, {
      props: {
        modelValue: ['x', 'y'],
        itemKey: (v: string) => v,
        itemTitle: (v: string) => v.toUpperCase(),
      },
    });
    expect(titles(wrapper)).toEqual(['X', 'Y']);
  });
});
