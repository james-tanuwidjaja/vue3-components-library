import { afterEach, describe, it, expect, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import JtDataTable from '@/components/JtDataTable/JtDataTable.vue';
import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import { createJt } from '@/plugin';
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
    expect(picker.text()).toContain('05/06/2026 \u2013 30/06/2026');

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
    expect(wrapper.text()).toContain('1\u20132 of 3');
  });

  it('navigates to a specific page via the pager', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pageSize: 2, filterable: false },
    });
    // Click "Last" to jump to page 2 (1 remaining row).
    const lastButton = wrapper.findAll('button').find((b) => b.text() === 'Last');
    await lastButton!.trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.text()).toContain('3\u20133 of 3');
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

  it('shows every row with pagination: false', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: i, name: `N${i}`, age: i }));
    const wrapper = mount(JtDataTable, { props: { columns, items: many, pagination: false } });
    expect(wrapper.findAll('tbody tr')).toHaveLength(12);
    expect(wrapper.find('.jt-table__footer').exists()).toBe(false);
  });
});

const people = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `P${i + 1}`,
  age: 20 + i,
}));
const bodyRows = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('tbody tr:not(.jt-table__details)');

describe('JtDataTable selection', () => {
  it('checks rows and emits their keys', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, selectable: true, filterable: false },
    });
    await bodyRows(wrapper)[1].find('input[type="checkbox"]').setValue(true);
    expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([[2]]);
  });

  it('selects every filtered row across pages from the header checkbox', async () => {
    const wrapper = mount(JtDataTable, {
      props: {
        columns,
        items: people,
        selectable: true,
        selected: [],
        'onUpdate:selected': (keys: unknown[]) => wrapper.setProps({ selected: keys as number[] }),
      },
    });
    await wrapper.find('.jt-table__filters input').setValue('P1');
    const all = wrapper.find('thead input[type="checkbox"]');
    await all.setValue(true);
    // P1, P10, P11, P12: on one page here, but select-all doesn't depend on the page.
    expect(wrapper.props('selected')).toEqual([1, 10, 11, 12]);
    expect((all.element as HTMLInputElement).checked).toBe(true);

    await all.setValue(false);
    expect(wrapper.props('selected')).toEqual([]);
  });

  it('shows the header checkbox as indeterminate when some rows are selected', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, selectable: true, selected: [3] },
    });
    const all = wrapper.find('thead input[type="checkbox"]').element as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    expect(all.checked).toBe(false);
    expect(bodyRows(wrapper)[2].attributes('aria-selected')).toBe('true');
  });

  it('shows the bulk-actions bar with the selected rows and a clear button', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, selectable: true, selected: [2, 5] },
      slots: {
        'bulk-actions': `<template #bulk-actions="{ rows }"><span class="bulk">{{ rows.map(r => r.name).join(',') }}</span></template>`,
      },
    });
    expect(wrapper.find('.jt-table__bulk-count').text()).toBe('2 selected');
    expect(wrapper.find('.bulk').text()).toBe('P2,P5');

    const clear = wrapper.findAll('.jt-table__bulk button').find((b) => b.text() === 'Clear');
    await clear!.trigger('click');
    expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([[]]);
  });

  it('hides the bulk-actions bar when nothing is selected', () => {
    const wrapper = mount(JtDataTable, { props: { columns, items: people, selectable: true } });
    expect(wrapper.find('.jt-table__toolbar').exists()).toBe(false);
  });
});

describe('JtDataTable row details', () => {
  const details = {
    expanded: `<template #expanded="{ row, collapse }"><div class="details">Age {{ row.age }}<button class="close" @click="collapse">x</button></div></template>`,
  };

  it('opens the details under a row when the row is clicked', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pagination: false, filterable: false },
      slots: details,
    });
    expect(wrapper.find('.details').exists()).toBe(false);

    await bodyRows(wrapper)[1].find('td:nth-child(2)').trigger('click');
    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(4);
    expect(rows[2].classes()).toContain('jt-table__details');
    expect(rows[2].find('td').attributes('colspan')).toBe('3');
    expect(wrapper.find('.details').text()).toContain('Age 25');
    expect(bodyRows(wrapper)[1].find('.jt-table__expand').attributes('aria-expanded')).toBe('true');

    await bodyRows(wrapper)[1].trigger('click');
    expect(wrapper.find('.details').exists()).toBe(false);
  });

  it('toggles from the chevron and closes with collapse()', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pagination: false, filterable: false },
      slots: details,
    });
    await bodyRows(wrapper)[0].find('.jt-table__expand').trigger('click');
    expect(wrapper.findAll('.details')).toHaveLength(1);
    expect(wrapper.emitted('update:expanded')!.at(-1)).toEqual([[0]]);

    await wrapper.find('.close').trigger('click');
    expect(wrapper.find('.details').exists()).toBe(false);
  });

  it('ignores clicks on buttons and fields inside the row', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pagination: false, filterable: false, selectable: true },
      slots: { ...details, actions: `<button class="act">Edit</button>` },
    });
    await bodyRows(wrapper)[0].find('.act').trigger('click');
    await bodyRows(wrapper)[0].find('input[type="checkbox"]').trigger('click');
    expect(wrapper.find('.details').exists()).toBe(false);
  });

  it('keeps several rows open, or one with single-expand', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, filterable: false },
      slots: details,
    });
    await bodyRows(wrapper)[0].trigger('click');
    await bodyRows(wrapper)[1].trigger('click');
    expect(wrapper.findAll('.details')).toHaveLength(2);

    await wrapper.setProps({ singleExpand: true, expanded: [] });
    await bodyRows(wrapper)[0].trigger('click');
    await bodyRows(wrapper)[1].trigger('click');
    expect(wrapper.emitted('update:expanded')!.at(-1)).toEqual([[2]]);
  });

  it('opens the rows given in v-model:expanded', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, expanded: [3] },
      slots: details,
    });
    expect(wrapper.find('.details').text()).toContain('Age 22');
  });

  it('is not expandable without the expanded slot', async () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, pagination: false } });
    expect(wrapper.find('.jt-table__expand').exists()).toBe(false);
    await bodyRows(wrapper)[0].trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(3);
  });
});

describe('JtDataTable server mode', () => {
  afterEach(() => vi.useRealTimers());

  it('shows items as given and emits update:options on mount and on changes', async () => {
    vi.useFakeTimers();
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people.slice(0, 5), server: true, totalItems: 42, pageSize: 5 },
    });
    await vi.runAllTimersAsync();
    expect(wrapper.emitted('update:options')).toEqual([
      [{ page: 1, pageSize: 5, sort: { key: null, direction: null }, filters: {} }],
    ]);
    expect(bodyRows(wrapper)).toHaveLength(5);
    expect(wrapper.text()).toContain('1\u20135 of 42');

    await wrapper.findAll('thead th')[1].trigger('click');
    await vi.runAllTimersAsync();
    expect(wrapper.emitted('update:options')!.at(-1)![0]).toMatchObject({
      sort: { key: 'age', direction: 'asc' },
    });
    // The table doesn't sort a server page itself.
    expect(bodyRows(wrapper)[0].text()).toContain('P1');

    const last = wrapper.findAll('button').find((b) => b.text() === 'Last');
    await last!.trigger('click');
    await vi.runAllTimersAsync();
    expect(wrapper.emitted('update:options')!.at(-1)![0]).toMatchObject({ page: 9 });
  });

  it('debounces filter changes and resets to page 1 in one emit', async () => {
    vi.useFakeTimers();
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, server: true, totalItems: 100, filterDebounce: 300 },
    });
    await vi.runAllTimersAsync();
    const last = wrapper.findAll('button').find((b) => b.text() === 'Last');
    await last!.trigger('click');
    await vi.runAllTimersAsync();
    const before = wrapper.emitted('update:options')!.length;

    const input = wrapper.find('.jt-table__filters input');
    await input.setValue('a');
    await input.setValue('ab');
    await vi.advanceTimersByTimeAsync(200);
    expect(wrapper.emitted('update:options')).toHaveLength(before);

    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.emitted('update:options')).toHaveLength(before + 1);
    expect(wrapper.emitted('update:options')!.at(-1)![0]).toMatchObject({
      page: 1,
      filters: { name: 'ab' },
    });
  });

  it('does not emit update:options outside server mode', async () => {
    vi.useFakeTimers();
    const wrapper = mount(JtDataTable, { props: { columns, items } });
    await vi.runAllTimersAsync();
    expect(wrapper.emitted('update:options')).toBeUndefined();
  });
});

describe('JtDataTable columns', () => {
  it('hides the columns in v-model:hidden-columns', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, pagination: false, hiddenColumns: ['age'] },
    });
    expect(wrapper.findAll('thead tr:first-child th').map((th) => th.text())).toEqual(['Name']);
    expect(bodyRows(wrapper)[0].findAll('td')).toHaveLength(1);
  });

  it('shows and hides columns from the Columns menu', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, columnToggle: true },
      attachTo: document.body,
    });
    const button = wrapper.findAll('.jt-table__tools button').find((b) => b.text() === 'Columns');
    await button!.trigger('click');

    const boxes = () =>
      [...document.querySelectorAll('.jt-table__columns input')] as HTMLInputElement[];
    expect(boxes()).toHaveLength(2);
    boxes()[1].click();
    await flushPromises();
    expect(wrapper.emitted('update:hiddenColumns')!.at(-1)).toEqual([['age']]);
    // The last visible column can't be hidden.
    expect(boxes()[0].disabled).toBe(true);
    wrapper.unmount();
  });

  it('clears the filter of a column that gets hidden', async () => {
    const wrapper = mount(JtDataTable, { props: { columns, items, pagination: false } });
    await wrapper.find('.jt-table__filters input').setValue('car');
    expect(bodyRows(wrapper)).toHaveLength(1);
    await wrapper.setProps({ hiddenColumns: ['name'] });
    expect(bodyRows(wrapper)).toHaveLength(3);
  });

  it('marks the first column and the control columns sticky', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, selectable: true, stickyFirstColumn: true, stickyHeader: true },
    });
    expect(wrapper.find('.jt-table__wrapper').classes()).toContain('jt-table__wrapper--sticky');
    const cells = bodyRows(wrapper)[0].findAll('td');
    expect(cells[0].classes()).toContain('jt-table__sticky');
    expect(cells[0].attributes('style')).toContain('left: 0rem');
    expect(cells[1].classes()).toContain('jt-table__sticky--edge');
    expect(cells[1].attributes('style')).toContain('left: 3rem');
    expect(cells[2].classes()).not.toContain('jt-table__sticky');
  });

  it('shows the sticky column shadow only while scrolled sideways', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, stickyFirstColumn: true },
    });
    const scroller = wrapper.find('.jt-table__wrapper');
    expect(scroller.classes()).not.toContain('jt-table__wrapper--scrolled-x');

    (scroller.element as HTMLElement).scrollLeft = 40;
    await scroller.trigger('scroll');
    expect(scroller.classes()).toContain('jt-table__wrapper--scrolled-x');

    (scroller.element as HTMLElement).scrollLeft = 0;
    await scroller.trigger('scroll');
    expect(scroller.classes()).not.toContain('jt-table__wrapper--scrolled-x');
  });

  it('keeps date cells on one line', () => {
    const wrapper = mount(JtDataTable, {
      props: {
        columns: [...columns, { key: 'joined', label: 'Joined', type: 'date' as const }],
        items: [{ name: 'Ann', age: 1, joined: '2026-01-15' }],
        filterable: false,
      },
    });
    const cells = bodyRows(wrapper)[0].findAll('td');
    expect(cells[2].classes()).toContain('jt-table__cell--nowrap');
    expect(cells[0].classes()).not.toContain('jt-table__cell--nowrap');
  });
});

describe('JtDataTable CSV export', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns the visible columns of the filtered, sorted rows', async () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items, hiddenColumns: [] },
    });
    await wrapper.findAll('thead th')[1].trigger('click');
    const csv = (wrapper.vm as any).exportCsv({ download: false });
    expect(csv).toBe('Name,Age\r\nAlice,25\r\nBob,30\r\nCarol,40');

    await wrapper.setProps({ hiddenColumns: ['age'] });
    expect((wrapper.vm as any).exportCsv({ download: false })).toBe(
      'Name\r\nAlice\r\nBob\r\nCarol',
    );
  });

  it('exports only the selected rows with rows: "selected"', () => {
    const wrapper = mount(JtDataTable, {
      props: { columns, items: people, selectable: true, selected: [4, 2] },
    });
    const csv = (wrapper.vm as any).exportCsv({ rows: 'selected', download: false });
    expect(csv).toBe('Name,Age\r\nP2,21\r\nP4,23');
  });

  it('downloads a file from the Export CSV button', async () => {
    const createObjectURL = vi.fn(() => 'blob:x');
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const wrapper = mount(JtDataTable, {
      props: { columns, items, exportable: true, exportFilename: 'people.csv' },
    });
    const button = wrapper.findAll('button').find((b) => b.text() === 'Export CSV');
    await button!.trigger('click');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('people.csv');
    vi.unstubAllGlobals();
  });

  it('formats money columns with the createJt() locale, right-aligned, and exports them', () => {
    const wrapper = mount(JtDataTable, {
      props: {
        columns: [{ key: 'total', label: 'Total', type: 'money' }],
        items: [{ total: 2500 }],
      },
      global: {
        plugins: [createJt({ locale: { money: { symbol: '$', thousands: ',', decimal: '.' } } })],
      },
    });
    const cell = wrapper.find('tbody td');
    expect(cell.text()).toBe('$2,500.00');
    expect(cell.classes()).toContain('jt-table__cell--money');
    expect((wrapper.vm as any).exportCsv({ download: false })).toBe('Total\r\n"$2,500.00"');
  });
});
