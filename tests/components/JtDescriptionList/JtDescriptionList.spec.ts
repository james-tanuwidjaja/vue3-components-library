import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtDescriptionList from '@/components/JtDescriptionList/JtDescriptionList.vue';
import type { JtDescriptionItem } from '@/types';

const record = {
  name: 'Acme Ltd',
  status: 'active',
  createdAt: new Date(2024, 2, 5),
  vip: false,
  notes: '',
  employees: 0,
};

const items: JtDescriptionItem[] = [
  { key: 'name', label: 'Customer' },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    items: [
      { value: 'active', title: 'Active' },
      { value: 'paused', title: 'Paused' },
    ],
    itemValue: 'value',
    itemLabel: 'title',
  },
  { key: 'createdAt', label: 'Created', type: 'date' },
  { key: 'vip', label: 'VIP', type: 'boolean' },
  { key: 'notes', label: 'Notes', span: 2 },
  { key: 'employees', label: 'Employees' },
];

const rows = (wrapper: ReturnType<typeof mount>) =>
  wrapper
    .findAll('.jt-description-list__item')
    .map((item) => [item.find('dt').text(), item.find('dd').text()]);

describe('JtDescriptionList', () => {
  it('renders a dl of labels and values read from data, formatted by type', () => {
    const wrapper = mount(JtDescriptionList, { props: { items, data: record } });
    expect(wrapper.find('dl').exists()).toBe(true);
    expect(rows(wrapper)).toEqual([
      ['Customer', 'Acme Ltd'],
      ['Status', 'Active'],
      ['Created', '2024-03-05'],
      ['VIP', 'No'],
      ['Notes', '\u2014'],
      ['Employees', '0'],
    ]);
    expect(wrapper.findAll('dd')[4].classes()).toContain('jt-description-list__value--empty');
  });

  it('prefers an item value over data, and runs format with the record', () => {
    const wrapper = mount(JtDescriptionList, {
      props: {
        data: record,
        items: [
          { key: 'name', label: 'Customer', value: 'Override' },
          {
            key: 'employees',
            label: 'Size',
            format: (value: number, data) => `${value} at ${data.name}`,
          },
        ],
      },
    });
    expect(rows(wrapper)).toEqual([
      ['Customer', 'Override'],
      ['Size', '0 at Acme Ltd'],
    ]);
  });

  it('works with values only, no data record', () => {
    const wrapper = mount(JtDescriptionList, {
      props: {
        items: [
          { key: 'a', label: 'A', value: 'one' },
          { key: 'b', label: 'B' },
        ],
      },
    });
    expect(rows(wrapper)).toEqual([
      ['A', 'one'],
      ['B', '\u2014'],
    ]);
  });

  it('leaves out hidden items', () => {
    const wrapper = mount(JtDescriptionList, {
      props: { data: record, items: [items[0], { ...items[1], hidden: true }] },
    });
    expect(rows(wrapper).map(([label]) => label)).toEqual(['Customer']);
  });

  it('sets the columns, spans (capped at the column count), layout, divider and empty text', () => {
    const wrapper = mount(JtDescriptionList, {
      props: {
        items: [...items, { key: 'x', label: 'Wide', span: 9 }],
        data: record,
        columns: 3,
        layout: 'horizontal',
        divided: true,
        emptyText: 'n/a',
      },
    });
    expect(wrapper.find('dl').attributes('style')).toContain('--_dl-columns: 3');
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-description-list--horizontal', 'jt-description-list--divided']),
    );
    const all = wrapper.findAll('.jt-description-list__item');
    expect(all[4].attributes('style')).toContain('grid-column: span 2');
    expect(all[6].attributes('style')).toContain('grid-column: span 3');
    expect(all[0].attributes('style')).toBeUndefined();
    expect(all[4].find('dd').text()).toBe('n/a');
  });

  it('defaults to two columns, labels on top', () => {
    const wrapper = mount(JtDescriptionList, { props: { items } });
    expect(wrapper.find('dl').attributes('style')).toContain('--_dl-columns: 2');
    expect(wrapper.classes()).toContain('jt-description-list--vertical');
  });

  it('item-<key> and label-<key> slots replace a value and a label', () => {
    const wrapper = mount(JtDescriptionList, {
      props: { items, data: record },
      slots: {
        'item-status': `<template #item-status="{ value, formatted, data }"><b>{{ value }}|{{ formatted }}|{{ data.name }}</b></template>`,
        'item-notes': '<i>none yet</i>',
        'label-name': '<em>Company</em>',
      },
    });
    expect(wrapper.find('dd b').text()).toBe('active|Active|Acme Ltd');
    const notes = wrapper.findAll('dd')[4];
    expect(notes.text()).toBe('none yet');
    expect(notes.classes()).not.toContain('jt-description-list__value--empty');
    expect(wrapper.find('dt em').text()).toBe('Company');
  });

  it('formats money items like a money table column', () => {
    const wrapper = mount(JtDescriptionList, {
      props: {
        items: [
          { key: 'price', label: 'Price', type: 'money', money: { symbol: 'Rp ', precision: 0 } },
        ],
        data: { price: 15000 },
      },
    });
    expect(wrapper.text()).toContain('Rp 15.000');
  });
});
