// Mount, update and unmount timings in jsdom, run with `npm run bench`. jsdom has no layout or
// paint, so these numbers compare scripting cost between versions and components; they are not
// what a browser shows. Benchmarks are not part of `npm test`.
//
// Note: `pagination: false` only hides the footer today; the table still renders the first
// `pageSize` rows, so that case measures 10 rows, not 1,000.
import { test } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import JtButton from '@/components/JtButton/JtButton.vue';
import JtDataTable from '@/components/JtDataTable/JtDataTable.vue';
import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtSelect from '@/components/JtSelect/JtSelect.vue';
import JtSidebar from '@/components/JtSidebar/JtSidebar.vue';
import JtSmartTable from '@/components/JtSmartTable/JtSmartTable.vue';
import JtTextField from '@/components/JtTextField/JtTextField.vue';
import type { JtMenuItem, JtTableColumn } from '@/types';

const columns: JtTableColumn[] = [
  { key: 'id', label: 'ID', type: 'number' },
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'email', label: 'Email', type: 'string' },
  { key: 'age', label: 'Age', type: 'number' },
  { key: 'joined', label: 'Joined', type: 'date' },
];

function rows(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    age: 20 + (i % 50),
    joined: new Date(2020, i % 12, (i % 28) + 1),
  }));
}

const rows1k = rows(1000);
const rows10k = rows(10_000);
const options = Array.from({ length: 200 }, (_, i) => ({ title: `Option ${i}`, value: i }));
const menu: JtMenuItem[] = Array.from({ length: 20 }, (_, g) => ({
  key: `group-${g}`,
  label: `Group ${g}`,
  children: Array.from({ length: 10 }, (_, i) => ({
    key: `item-${g}-${i}`,
    label: `Item ${g}.${i}`,
  })),
}));

test('mount + unmount', async ({ bench }) => {
  await bench.compare(
    bench('JtButton', () => {
      mount(JtButton, { slots: { default: 'Save' } }).unmount();
    }),
    bench('JtTextField', () => {
      mount(JtTextField, { props: { label: 'Name', modelValue: 'Ada' } }).unmount();
    }),
    bench('JtSelect, 200 options, closed', () => {
      mount(JtSelect, { props: { items: options, modelValue: 3 } }).unmount();
    }),
    bench('JtSelect, 200 options, opened', async () => {
      const wrapper = mount(JtSelect, { props: { items: options }, attachTo: document.body });
      await wrapper.find('[role="combobox"]').trigger('click');
      await flushPromises();
      wrapper.unmount();
    }),
    bench('JtDatePicker, opened', async () => {
      const wrapper = mount(JtDatePicker, { attachTo: document.body });
      await wrapper.find('.jt-field__control').trigger('click');
      await flushPromises();
      wrapper.unmount();
    }),
    bench('JtSidebar, 20 groups x 10 items', () => {
      mount(JtSidebar, { props: { items: menu } }).unmount();
    }),
  );
});

test('tables: mount + unmount', async ({ bench }) => {
  await bench.compare(
    bench('JtDataTable, 1,000 rows, paged (10)', () => {
      mount(JtDataTable, { props: { columns, items: rows1k } }).unmount();
    }),
    bench('JtDataTable, 1,000 rows, pagination: false', () => {
      mount(JtDataTable, { props: { columns, items: rows1k, pagination: false } }).unmount();
    }),
    bench('JtDataTable, 10,000 rows, paged (10)', () => {
      mount(JtDataTable, { props: { columns, items: rows10k } }).unmount();
    }),
    bench('JtSmartTable, 1,000 rows, paged (10)', () => {
      mount(JtSmartTable, { props: { columns, items: rows1k } }).unmount();
    }),
  );
});

test('JtDataTable, 10,000 rows: updates', async ({ bench }) => {
  const table = mount(JtDataTable, { props: { columns, items: rows10k } });
  const header = table.findAll('thead th')[1];
  const filter = table.findAll('.jt-table__filters td')[1].find('input'); // the Name column
  let query = 0;

  await bench.compare(
    bench('sort by a column', async () => {
      await header.trigger('click');
    }),
    bench('type in the Name filter', async () => {
      await filter.setValue(`User ${++query % 100}`);
    }),
    bench('replace items', async () => {
      await table.setProps({ items: rows10k.slice() });
    }),
  );
  table.unmount();
});
