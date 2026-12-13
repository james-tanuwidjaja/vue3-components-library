import { describe, it, expect } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import JtDataTable from '@/components/JtDataTable/JtDataTable.vue';
import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import type { JtTableColumn } from '@/types';

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'age', label: 'Age', type: 'number' },
];

const items = [
  { name: 'Bob', age: 30 },
  { name: 'Alice', age: 25 },
  { name: 'Carol', age: 40 },
];

describe('JtDataTable', () => {
  it('shows a monochrome SVG sort icon for every sort state', async () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, pagination: false } });
    const header = () => wrapper.findAll('thead th')[0];
    const icon = () => header().find('.jt-table__sort-icon svg');

    // No text glyphs (iOS draws "↕" as a color emoji).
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

  it('renders a row per item', () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, pagination: false } });
    expect(wrapper.findAll('tbody tr')).toHaveLength(3);
  });

  it('sorts ascending when a sortable header is clicked', async () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, pagination: false } });
    await wrapper.findAll('thead th')[0].trigger('click');

    const firstRowName = wrapper.findAll('tbody tr')[0].findAll('td')[0].text();
    expect(firstRowName).toBe('Alice');
  });

  it('filters rows via the column filter input', async () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, pagination: false } });
    await wrapper.find('.jt-table__filters input').setValue('car');

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0].text()).toContain('Carol');
  });

  it('filters a date column by a range with filter: "range"', async () => {
    const wrapper = mount(JtDataTable, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'joined', label: 'Joined', type: 'date', filter: 'range' },
          { key: 'left', label: 'Left', type: 'date' },
        ],
        items: [
          { name: 'Bob', joined: '2026-06-01' },
          { name: 'Alice', joined: '2026-06-10' },
          { name: 'Carol', joined: '2026-07-01' },
        ],
      },
      attachTo: document.body,
    });
    const names = () => wrapper.findAll('tbody tr').map((row) => row.find('td').text());
    const picker = wrapper.findComponent(JtDateRangePicker);
    expect(wrapper.findAllComponents(JtDatePicker)).toHaveLength(1);

    picker.vm.$emit('update:modelValue', { start: '2026-06-05', end: '2026-06-30' });
    await flushPromises();
    expect(names()).toEqual(['Alice']);
    expect(picker.text()).toContain('05/06/2026 – 30/06/2026');

    await picker.find('[aria-label="Clear"]').trigger('click');
    expect(names()).toEqual(['Bob', 'Alice', 'Carol']);
    wrapper.unmount();
  });

  it('paginates with the configured page size', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pageSize: 2, filterable: false },
    });
    expect(wrapper.findAll('tbody tr')).toHaveLength(2);
    // Numbered pager: First / 1 2 / Last, plus the range summary.
    expect(wrapper.text()).toContain('First');
    expect(wrapper.text()).toContain('Last');
    expect(wrapper.text()).toContain('1–2 of 3');
  });

  it('navigates to a specific page via the pager', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pageSize: 2, filterable: false },
    });
    // Click "Last" to jump to page 2 (1 remaining row).
    const lastButton = wrapper.findAll('button').find((b) => b.text() === 'Last');
    await lastButton!.trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.text()).toContain('3–3 of 3');
  });

  it('shows skeleton rows when loading', () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, loading: true } });
    expect(wrapper.find('.jt-skeleton').exists()).toBe(true);
  });

  it('renders a custom cell via a slot named after the column key', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pagination: false, filterable: false },
      slots: {
        name: `<template #name="{ value }"><b class="custom">{{ value }}</b></template>`,
      },
    });
    const custom = wrapper.findAll('.custom');
    expect(custom).toHaveLength(3);
    expect(custom[0].text()).toBe('Bob');
  });

  it('shows noDataText when there are no rows', () => {
    const wrapper = mount(JtDataTable, { props: { columns, items: [], noDataText: 'Nothing' } });
    expect(wrapper.find('.jt-table__empty').text()).toBe('Nothing');
  });

  it('renders the empty slot with filtered and clearFilters', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pagination: false },
      slots: {
        empty: `<template #empty="{ filtered, clearFilters }">
          <span class="state">{{ filtered ? 'no-results' : 'no-data' }}</span>
          <button class="clear" @click="clearFilters">Clear</button>
        </template>`,
      },
    });
    await wrapper.find('.jt-table__filters input').setValue('zzz');
    expect(wrapper.find('.state').text()).toBe('no-results');

    await wrapper.find('.clear').trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(3);
    expect(wrapper.find('.state').exists()).toBe(false);
  });

  it('passes filtered = false to the empty slot when there are no items', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: [] },
      slots: { empty: `<template #empty="{ filtered }">{{ String(filtered) }}</template>` },
    });
    expect(wrapper.find('.jt-table__empty').text()).toBe('false');
  });
});
