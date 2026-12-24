import { describe, it, expect, afterEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtCheckbox from '@/components/JtCheckbox/JtCheckbox.vue';
import JtFilterBar from '@/components/JtFilterBar/JtFilterBar.vue';
import JtSelect from '@/components/JtSelect/JtSelect.vue';
import type { JtFilterField } from '@/types';

const filters: JtFilterField[] = [
  { key: 'q', label: 'Search' },
  { key: 'status', label: 'Status', type: 'select', items: ['open', 'closed'] },
  { key: 'range', label: 'Placed', type: 'date-range' },
  { key: 'due', label: 'Due', type: 'date' },
  { key: 'late', label: 'Late only', type: 'boolean' },
];

let wrapper: VueWrapper<any>;
afterEach(() => {
  wrapper?.unmount();
  vi.useRealTimers();
});
/** Mounts with a working v-model and v-model:saved. */
const make = (props: Record<string, unknown> = {}, slots = {}) =>
  (wrapper = mount(JtFilterBar as any, {
    props: {
      filters,
      modelValue: {},
      'onUpdate:modelValue': (modelValue: unknown) => wrapper.setProps({ modelValue }),
      'onUpdate:saved': (saved: unknown) => wrapper.setProps({ saved }),
      ...props,
    },
    slots,
    attachTo: document.body,
  }));
const model = () => wrapper.props('modelValue');
const button = (text: string) =>
  wrapper.findAll('.jt-filter-bar__actions button').find((b) => b.text().includes(text))!;
const menu = () => document.querySelector<HTMLElement>('.jt-filter-bar__menu')!;

describe('JtFilterBar', () => {
  it('shows a labelled field per filter', () => {
    make();
    expect(wrapper.find('[role="search"]').attributes('aria-label')).toBe('Filters');
    for (const { label } of filters) expect(wrapper.text()).toContain(label);
  });

  it('updates the model and leaves empty filters out', async () => {
    make();
    wrapper.findComponent(JtSelect).vm.$emit('update:modelValue', 'open');
    await flushPromises();
    wrapper.findComponent(JtCheckbox).vm.$emit('update:modelValue', true);
    await flushPromises();
    expect(model()).toEqual({ status: 'open', late: true });
    wrapper.findComponent(JtCheckbox).vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(model()).toEqual({ status: 'open' });
  });

  it('waits for a pause in typing, and Enter applies at once', async () => {
    vi.useFakeTimers();
    make();
    const input = wrapper.find('input');
    await input.setValue('ab');
    expect(model()).toEqual({});
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(model()).toEqual({ q: 'ab' });
    await input.setValue('abc');
    await input.trigger('keydown', { key: 'Enter' });
    expect(model()).toEqual({ q: 'abc' });
    vi.runAllTimers();
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2);
  });

  it('keeps typed text when another filter changes before the pause is over', async () => {
    vi.useFakeTimers();
    make();
    await wrapper.find('input').setValue('ab');
    wrapper.findComponent(JtSelect).vm.$emit('update:modelValue', 'open');
    await nextTick();
    expect(model()).toEqual({ q: 'ab', status: 'open' });
  });

  it('clears every filter, with their count on the button', async () => {
    make({ modelValue: { status: 'open', late: true, q: '' } });
    expect(button('Clear').text()).toBe('Clear (2)');
    await button('Clear').trigger('click');
    expect(model()).toEqual({});
    expect(button('Clear')).toBeUndefined();
  });

  it('has no saved filters menu without the saved prop', () => {
    make();
    expect(button('Saved filters')).toBeUndefined();
  });

  it('saves, replaces, applies and deletes saved filters', async () => {
    make({ saved: [], modelValue: { status: 'open' } });
    const saveAs = async (name: string) => {
      const input = menu().querySelector('input')!;
      input.value = name;
      input.dispatchEvent(new Event('input'));
      await flushPromises();
      menu().querySelector<HTMLElement>('.jt-filter-bar__save button')!.click();
      await flushPromises();
    };
    await button('Saved filters').trigger('click');
    await saveAs('Open ones');
    expect(wrapper.props('saved')).toEqual([{ name: 'Open ones', values: { status: 'open' } }]);
    expect(button('Open ones')).toBeDefined();

    await wrapper.setProps({ modelValue: { late: true } });
    await button('Saved filters').trigger('click');
    await saveAs('Open ones');
    expect(wrapper.props('saved')).toEqual([{ name: 'Open ones', values: { late: true } }]);

    await wrapper.setProps({ modelValue: {} });
    await button('Saved filters').trigger('click');
    menu().querySelector<HTMLElement>('.jt-filter-bar__apply')!.click();
    await flushPromises();
    expect(model()).toEqual({ late: true });

    await button('Open ones').trigger('click');
    menu().querySelector<HTMLElement>('[aria-label="Delete Open ones"]')!.click();
    await flushPromises();
    expect(wrapper.props('saved')).toEqual([]);
  });

  it('takes a custom field through its slot', async () => {
    make(
      { modelValue: { q: 'x' } },
      {
        'filter-q': `<template #filter-q="{ value, update }"><button class="own" @click="update('y')">{{ value }}</button></template>`,
      },
    );
    expect(wrapper.find('.own').text()).toBe('x');
    await wrapper.find('.own').trigger('click');
    expect(model()).toEqual({ q: 'y' });
  });
});
