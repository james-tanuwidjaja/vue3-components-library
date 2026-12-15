import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtSmartTable from '@/components/JtSmartTable/JtSmartTable.vue';
import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import { required } from '@/constants';
import type { JtTableColumn } from '@/types';

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name', type: 'string', rules: [required('Name required')] },
  { key: 'age', label: 'Age', type: 'number' },
];

const items = [
  { id: 1, name: 'Bob', age: 30 },
  { id: 2, name: 'Alice', age: 25 },
];

const findButtonByText = (wrapper: ReturnType<typeof mount>, text: string) =>
  wrapper.findAll('button').find((b) => b.text() === text);

describe('JtSmartTable', () => {
  it('shows a monochrome SVG sort icon for every sort state', async () => {
    const wrapper = mount(JtSmartTable, { props: { columns, items, pagination: false } });
    const header = () => wrapper.findAll('thead th')[0];
    const icon = () => header().find('.jt-table__sort-icon svg');

    // No text glyphs (iOS draws the up-down arrow U+2195 as a color emoji).
    expect(header().find('.jt-table__sort-icon').text()).toBe('');
    expect(icon().attributes('data-direction')).toBe('none');
    expect(
      wrapper.findAll('thead th')[1].find('.jt-table__sort-icon svg').attributes('data-direction'),
    ).toBe('none');

    await header().trigger('click');
    expect(icon().attributes('data-direction')).toBe('asc');
    await header().trigger('click');
    expect(icon().attributes('data-direction')).toBe('desc');
    await header().trigger('click');
    expect(icon().attributes('data-direction')).toBe('none');
  });

  it('filters a date column by a range, and still edits it as one day', async () => {
    const wrapper = mount(JtSmartTable, {
      props: {
        columns: [{ key: 'due', label: 'Due', type: 'date', filter: 'range' }],
        items: [
          { id: 1, due: '2026-06-01' },
          { id: 2, due: '2026-06-10' },
        ],
      },
    });
    const pickers = () => wrapper.findAllComponents(JtDateRangePicker);
    pickers()[0]!.vm.$emit('update:modelValue', { start: '2026-06-05', end: '2026-06-30' });
    await wrapper.vm.$nextTick();
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.find('tbody').text()).toContain('2026-06-10');

    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    expect(pickers()).toHaveLength(1);
  });

  it('deletes a row and emits update:items + delete', async () => {
    const wrapper = mount(JtSmartTable, { props: { columns, items, pagination: false } });

    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Delete');
    await deleteBtn!.trigger('click');

    expect(wrapper.emitted('delete')).toBeTruthy();
    const updated = wrapper.emitted('update:items')?.at(-1)?.[0] as any[];
    expect(updated).toHaveLength(1);
  });

  it('blocks save when a required field is empty, then adds when valid', async () => {
    const wrapper = mount(JtSmartTable, { props: { columns, items, pagination: false } });

    await findButtonByText(wrapper, '+ Add')!.trigger('click');

    // Save with empty name -> blocked, error shown, no emit.
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    expect(wrapper.emitted('add')).toBeFalsy();
    expect(wrapper.text()).toContain('Name required');
    // In the row the error is a red border with the message as a tooltip, not a line of text.
    const nameField = wrapper.find('.jt-table__edit-field');
    expect(nameField.attributes('title')).toBe('Name required');
    expect(nameField.find('.jt-field__control--error').exists()).toBe(true);

    // Fill the first edit cell (name) and save.
    await wrapper.find('tbody tr input').setValue('Dave');
    await findButtonByText(wrapper, 'Save')!.trigger('click');

    expect(wrapper.emitted('add')).toBeTruthy();
    const added = wrapper.emitted('add')?.at(-1)?.[0] as any;
    expect(added.name).toBe('Dave');
    const updated = wrapper.emitted('update:items')?.at(-1)?.[0] as any[];
    expect(updated).toHaveLength(3);
  });

  it('edits an existing row', async () => {
    const wrapper = mount(JtSmartTable, { props: { columns, items, pagination: false } });

    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Bobby');
    await findButtonByText(wrapper, 'Save')!.trigger('click');

    expect(wrapper.emitted('update')).toBeTruthy();
    const updatedRow = wrapper.emitted('update')?.at(-1)?.[0] as any;
    expect(updatedRow.name).toBe('Bobby');
  });

  it('renders the empty slot in place of noDataText', () => {
    const wrapper = mount(JtSmartTable, {
      props: { columns, items: [] },
      slots: {
        empty: `<template #empty="{ filtered }"><p class="state">{{ String(filtered) }}</p></template>`,
      },
    });
    expect(wrapper.find('.jt-table__empty .state').text()).toBe('false');
  });

  it('shows every row with pagination: false', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ ...items[0], id: i }));
    const wrapper = mount(JtSmartTable, { props: { columns, items: many, pagination: false } });
    expect(wrapper.findAll('tbody tr')).toHaveLength(12);
  });
});
