import { afterEach, describe, it, expect, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import JtSmartTable from '@/components/JtSmartTable/JtSmartTable.vue';
import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import JtMoneyField from '@/components/JtMoneyField/JtMoneyField.vue';
import { closeDialog, closeToast, dialogStack, toastStack } from '@/composables';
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

/** Answer the open confirm() dialog (there is no provider in these tests). */
async function answer(ok: boolean): Promise<void> {
  await flushPromises();
  const entry = dialogStack.at(-1);
  expect(entry, 'a confirm dialog is open').toBeTruthy();
  closeDialog(entry!.id, ok);
  await flushPromises();
}

/** Mount with v-model:items wired, so emitted changes come back as props. */
function mountTable(props: Record<string, unknown>, options: Record<string, unknown> = {}) {
  const wrapper: ReturnType<typeof mount> = mount(JtSmartTable, {
    props: {
      columns,
      items,
      pagination: false,
      'onUpdate:items': (next: any[]) => wrapper.setProps({ items: next }),
      ...props,
    },
    ...options,
  });
  return wrapper;
}

afterEach(() => {
  dialogStack.splice(0, dialogStack.length);
  toastStack.splice(0, toastStack.length);
});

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
    // Asks first.
    expect(wrapper.emitted('delete')).toBeFalsy();
    await answer(true);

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

const rowsText = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('tbody tr').map((tr) => tr.text());

describe('JtSmartTable money columns', () => {
  const moneyColumns: JtTableColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'amount', label: 'Amount', type: 'money' },
    {
      key: 'usd',
      label: 'USD',
      type: 'money',
      money: { symbol: '$', thousands: ',', decimal: '.' },
    },
  ];
  const moneyItems = [
    { id: 1, name: 'A', amount: 1234.5, usd: -1000 },
    { id: 2, name: 'B', amount: 50, usd: 20 },
  ];

  it('formats with the locale defaults, per-column overrides and right-aligned cells', () => {
    const wrapper = mountTable({ columns: moneyColumns, items: moneyItems });
    const cells = wrapper.findAll('tbody tr')[0].findAll('td');
    expect(cells[1].text()).toBe('1.234,50');
    expect(cells[2].text()).toBe('-$1,000.00');
    expect(cells[1].classes()).toContain('jt-table__cell--money');
  });

  it('filters by a minimum and maximum amount', async () => {
    const wrapper = mountTable({ columns: moneyColumns, items: moneyItems });
    const [min, max] = wrapper.find('.jt-table__filters').findAllComponents(JtMoneyField);
    min.vm.$emit('update:modelValue', 100);
    await flushPromises();
    expect(rowsText(wrapper)).toHaveLength(1);
    expect(rowsText(wrapper)[0]).toContain('A');
    min.vm.$emit('update:modelValue', null);
    await flushPromises();
    max.vm.$emit('update:modelValue', 100);
    await flushPromises();
    expect(rowsText(wrapper)[0]).toContain('B');
  });

  it('edits a money cell with JtMoneyField', async () => {
    const wrapper = mountTable({ columns: moneyColumns, items: moneyItems });
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    const fields = wrapper.find('tbody').findAllComponents(JtMoneyField);
    expect(fields).toHaveLength(2);
    expect(fields[1].props('decimal')).toBe('.');
  });
});

describe('JtSmartTable saving through an API', () => {
  it('shows a spinner, then saves the row the API returns', async () => {
    let finish!: (row: any) => void;
    const save = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    const wrapper = mountTable({ save });

    await findButtonByText(wrapper, '+ Add')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Dave');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ name: 'Dave' }), {
      isNew: true,
      original: null,
    });
    expect(wrapper.find('.jt-table__row--editing .jt-spinner').exists()).toBe(true);

    finish({ id: 9, name: 'Dave', age: null });
    await flushPromises();
    expect(wrapper.emitted('add')?.[0]?.[0]).toEqual({ id: 9, name: 'Dave', age: null });
    expect(wrapper.find('.jt-table__row--editing').exists()).toBe(false);
  });

  it('keeps the row in edit mode and shows server errors on the cells', async () => {
    const save = vi.fn().mockRejectedValue({ errors: { name: 'Name is taken' } });
    const wrapper = mountTable({ save });
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Alice');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    await flushPromises();

    expect(wrapper.find('.jt-table__row--editing').exists()).toBe(true);
    expect(wrapper.find('.jt-table__edit-field').attributes('title')).toBe('Name is taken');
    expect(save.mock.calls[0][1]).toEqual({ isNew: false, original: items[0] });
    expect(wrapper.emitted('update')).toBeFalsy();
  });

  it('shows a row message when the API fails without field errors', async () => {
    const save = vi.fn().mockRejectedValue(new Error('Server is down'));
    const wrapper = mountTable({ save });
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    await flushPromises();
    expect(wrapper.find('.jt-table__row-error').text()).toBe('Server is down');
  });
});

describe('JtSmartTable deleting', () => {
  it('keeps the row when the confirmation is declined', async () => {
    const wrapper = mountTable({});
    await findButtonByText(wrapper, 'Delete')!.trigger('click');
    await answer(false);
    expect(wrapper.emitted('delete')).toBeFalsy();
  });

  it('deletes through remove() and keeps the row when it fails', async () => {
    const remove = vi.fn().mockRejectedValueOnce(new Error('Locked')).mockResolvedValue(undefined);
    const wrapper = mountTable({ remove });
    await findButtonByText(wrapper, 'Delete')!.trigger('click');
    await answer(true);
    expect(remove).toHaveBeenCalledWith([items[0]]);
    expect(wrapper.find('[role="alert"]').text()).toContain('Locked');
    expect(wrapper.emitted('delete')).toBeFalsy();

    await findButtonByText(wrapper, 'Delete')!.trigger('click');
    await answer(true);
    expect(wrapper.emitted('delete')?.[0]?.[0]).toEqual(items[0]);
  });

  it('deletes at once with Undo in a toast in undo mode', async () => {
    const remove = vi.fn();
    const wrapper = mountTable({ deleteMode: 'undo', remove });
    await findButtonByText(wrapper, 'Delete')!.trigger('click');
    await flushPromises();
    expect(dialogStack).toHaveLength(0);
    expect(rowsText(wrapper)).toHaveLength(1);
    expect(toastStack[0].options.action).toBe('Undo');

    closeToast(toastStack[0].id, 'action');
    await flushPromises();
    expect(rowsText(wrapper)).toHaveLength(2);
    expect(rowsText(wrapper)[0]).toContain('Bob');
    expect(remove).not.toHaveBeenCalled();
  });

  it('calls remove() once the Undo toast closes without Undo', async () => {
    const remove = vi.fn();
    const wrapper = mountTable({ deleteMode: 'undo', remove });
    await findButtonByText(wrapper, 'Delete')!.trigger('click');
    await flushPromises();
    closeToast(toastStack[0].id, 'timeout');
    await flushPromises();
    expect(remove).toHaveBeenCalledWith([items[0]]);
    expect(rowsText(wrapper)).toHaveLength(1);
  });

  it('deletes the selected rows after one confirmation', async () => {
    const wrapper = mountTable({ selectable: true });
    await wrapper.find('thead input[type="checkbox"]').setValue(true);
    expect(wrapper.text()).toContain('2 selected');
    await findButtonByText(wrapper, 'Delete selected')!.trigger('click');
    await flushPromises();
    expect(dialogStack.at(-1)?.props.message).toBe('Delete 2 rows?');
    await answer(true);
    expect(wrapper.emitted('delete')).toHaveLength(2);
    expect(wrapper.emitted('update:selected')?.at(-1)?.[0]).toEqual([]);
  });
});

describe('JtSmartTable editing', () => {
  it('renders #edit:<key> slots with the value and an update function', async () => {
    const wrapper = mountTable(
      {},
      {
        slots: {
          'edit:name': `<template #edit:name="{ value, update }">
            <input class="custom" :value="value" @input="update($event.target.value)" />
          </template>`,
        },
      },
    );
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    const input = wrapper.find('input.custom');
    expect((input.element as HTMLInputElement).value).toBe('Bob');
    await input.setValue('Robert');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    expect((wrapper.emitted('update')?.[0]?.[0] as any).name).toBe('Robert');
  });

  it('starts new rows with default-row values', async () => {
    const wrapper = mountTable({ defaultRow: () => ({ age: 18 }) });
    await findButtonByText(wrapper, '+ Add')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Eve');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    expect(wrapper.emitted('add')?.[0]?.[0]).toEqual({ name: 'Eve', age: 18 });
  });

  it('locks rows with can-edit and can-delete', () => {
    const wrapper = mountTable({
      canEdit: (row: any) => row.id !== 1,
      canDelete: (row: any) => row.id !== 2,
    });
    const [first, second] = wrapper.findAll('tbody tr');
    const button = (tr: any, text: string) =>
      tr.findAll('button').find((b: any) => b.text() === text);
    expect(button(first, 'Edit').attributes('disabled')).toBeDefined();
    expect(button(first, 'Delete').attributes('disabled')).toBeUndefined();
    expect(button(second, 'Edit').attributes('disabled')).toBeUndefined();
    expect(button(second, 'Delete').attributes('disabled')).toBeDefined();
  });

  it('saves with Enter, cancels with Esc and edits on double-click', async () => {
    const wrapper = mountTable({});
    await wrapper.findAll('tbody tr')[0].find('td').trigger('dblclick');
    const input = wrapper.find('tbody tr input');
    expect((input.element as HTMLInputElement).value).toBe('Bob');
    await input.setValue('Bobby');
    await input.trigger('keydown', { key: 'Enter' });
    expect((wrapper.emitted('update')?.[0]?.[0] as any).name).toBe('Bobby');

    await wrapper.findAll('tbody tr')[1].find('td').trigger('dblclick');
    await wrapper.find('tbody tr input').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.jt-table__row--editing').exists()).toBe(false);
    expect(dialogStack).toHaveLength(0);
  });

  it('asks before Esc or Cancel throws away changes', async () => {
    const wrapper = mountTable({});
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Changed');
    await wrapper.find('tbody tr input').trigger('keydown', { key: 'Escape' });
    await answer(false);
    expect(wrapper.find('.jt-table__row--editing').exists()).toBe(true);

    await findButtonByText(wrapper, 'Cancel')!.trigger('click');
    await answer(true);
    expect(wrapper.find('.jt-table__row--editing').exists()).toBe(false);
  });

  it('asks before paging, sorting or filtering away from unsaved input', async () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: i, name: `N${i}`, age: i }));
    const wrapper = mountTable({ items: many, pagination: true });
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Changed');

    await wrapper.find('[aria-label="Page 2"]').trigger('click');
    await answer(false);
    expect(wrapper.find('[aria-current="page"]').text()).toBe('1');

    await wrapper.findAll('thead th')[0].trigger('click');
    await answer(false);
    expect(wrapper.find('thead th svg').attributes('data-direction')).toBe('none');

    await wrapper.find('[aria-label="Page 2"]').trigger('click');
    await answer(true);
    expect(wrapper.find('[aria-current="page"]').text()).toBe('2');
    expect(wrapper.find('.jt-table__row--editing').exists()).toBe(false);
  });

  it('asks before starting another edit over unsaved input', async () => {
    const wrapper = mountTable({});
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Changed');
    await wrapper.findAll('tbody tr')[1].find('td').trigger('dblclick');
    await answer(false);
    expect((wrapper.find('tbody tr input').element as HTMLInputElement).value).toBe('Changed');
  });

  it('copies a row into the Add form with Duplicate', async () => {
    const wrapper = mountTable({ duplicable: true });
    await findButtonByText(wrapper, 'Duplicate')!.trigger('click');
    expect((wrapper.find('tbody tr input').element as HTMLInputElement).value).toBe('Bob');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    expect(wrapper.emitted('add')?.[0]?.[0]).toEqual({ name: 'Bob', age: 30 });
  });
});

describe('JtSmartTable batch editing', () => {
  async function editFirstName(wrapper: ReturnType<typeof mount>, name: string) {
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue(name);
    await findButtonByText(wrapper, 'Save')!.trigger('click');
  }

  it('keeps saved rows pending until Save all, then sends every change at once', async () => {
    const saveAll = vi.fn().mockResolvedValue({ added: [{ id: 3, name: 'New', age: null }] });
    const wrapper = mountTable({ batch: true, saveAll });
    await editFirstName(wrapper, 'Bobby');
    expect(wrapper.emitted('update')).toBeFalsy();
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('Bobby');

    await findButtonByText(wrapper, '+ Add')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('New');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    expect(wrapper.text()).toContain('2 unsaved changes');

    await findButtonByText(wrapper, 'Delete')!.trigger('click');
    await answer(true);
    expect(wrapper.find('.jt-table__row--deleted').exists()).toBe(false);

    await wrapper
      .findAll('tbody tr')[1]
      .findAll('button')
      .find((b) => b.text() === 'Delete')!
      .trigger('click');
    await answer(true);
    expect(wrapper.find('.jt-table__row--deleted').text()).toContain('Alice');

    await findButtonByText(wrapper, 'Save all')!.trigger('click');
    await flushPromises();
    expect(saveAll).toHaveBeenCalledWith({
      added: [],
      updated: [{ id: 1, name: 'Bobby', age: 30 }],
      deleted: [items[1]],
    });
    expect(wrapper.emitted('update:items')?.at(-1)?.[0]).toEqual([
      { id: 1, name: 'Bobby', age: 30 },
    ]);
    expect(wrapper.text()).not.toContain('unsaved changes');
  });

  it('shows errors per row when Save all fails and keeps the changes', async () => {
    const saveAll = vi.fn().mockRejectedValue({ errors: { updated: [{ name: 'Too short' }] } });
    const wrapper = mountTable({ batch: true, saveAll });
    await editFirstName(wrapper, 'B');
    await findButtonByText(wrapper, 'Save all')!.trigger('click');
    await flushPromises();
    expect(wrapper.find('.jt-table__row-error').text()).toBe('Name: Too short');
    expect(wrapper.text()).toContain('1 unsaved changes');

    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    expect(wrapper.find('.jt-table__edit-field').attributes('title')).toBe('Too short');
  });

  it('reverts a changed row and discards all after asking', async () => {
    const wrapper = mountTable({ batch: true });
    await editFirstName(wrapper, 'Bobby');
    await findButtonByText(wrapper, 'Revert')!.trigger('click');
    await answer(false);
    expect(wrapper.text()).toContain('Bobby');
    await findButtonByText(wrapper, 'Revert')!.trigger('click');
    await answer(true);
    expect(wrapper.text()).not.toContain('Bobby');

    await editFirstName(wrapper, 'Bobby');
    await findButtonByText(wrapper, 'Discard')!.trigger('click');
    await answer(true);
    expect(wrapper.text()).not.toContain('Bobby');
    expect(wrapper.emitted('update:items')).toBeFalsy();
  });

  it('exposes hasUnsavedChanges and confirmDiscard()', async () => {
    const wrapper = mountTable({ batch: true });
    const vm = wrapper.vm as any;
    expect(vm.hasUnsavedChanges).toBe(false);
    await editFirstName(wrapper, 'Bobby');
    expect(vm.hasUnsavedChanges).toBe(true);
    const done = vm.confirmDiscard();
    await answer(true);
    await expect(done).resolves.toBe(true);
    expect(vm.hasUnsavedChanges).toBe(false);
  });
});

describe('JtSmartTable CSV', () => {
  it('imports valid lines as unsaved rows and lists the others', async () => {
    const wrapper = mountTable({});
    const result = await (wrapper.vm as any).importCsv('Name,Age\r\nDave,41\r\n,20\r\nEve,abc\r\n');
    await flushPromises();
    expect(result).toMatchObject({ added: 1, updated: 0, cancelled: false });
    expect(result.issues).toEqual([
      { line: 3, message: 'Name: Name required' },
      { line: 4, message: 'Age: "abc" is not valid' },
    ]);
    expect(wrapper.find('.jt-table__row--added').text()).toContain('Dave');
    expect(wrapper.find('.jt-table__issues').text()).toContain('Line 3');
    expect(wrapper.emitted('import')).toHaveLength(1);
    expect(wrapper.emitted('update:items')).toBeFalsy();
  });

  it('asks before an import replaces existing rows', async () => {
    const wrapper = mountTable({});
    const pending = (wrapper.vm as any).importCsv('id;Name;Age\n1;Bobby;31\n');
    await answer(true);
    await expect(pending).resolves.toMatchObject({ updated: 1 });
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('Bobby');
  });

  it('updates only the columns in the file, keeping the others', async () => {
    const wrapper = mountTable({ batch: true });
    const pending = (wrapper.vm as any).importCsv('id,Age\n1,31\n');
    await answer(true);
    await expect(pending).resolves.toMatchObject({ added: 0, updated: 1 });
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('Bob');
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('31');
  });

  it('in update mode, skips rows whose key matches no row', async () => {
    const wrapper = mountTable({ importMode: 'update' });
    const pending = (wrapper.vm as any).importCsv('id,Name\n2,Alicia\n9,Zed\n,Nobody\n');
    await answer(true);
    const result = await pending;
    expect(result).toMatchObject({ added: 0, updated: 1 });
    expect(result.issues).toEqual([
      { line: 3, message: 'No row has the key "9"' },
      { line: 4, message: 'No row has the key ""' },
    ]);
    expect(wrapper.text()).not.toContain('Zed');
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('Alicia');
  });

  it('in add mode, adds every row and drops keys that are taken', async () => {
    const wrapper = mountTable({ importMode: 'add' });
    const result = await (wrapper.vm as any).importCsv('id,Name,Age\n1,Bob,30\n7,Gus,50\n');
    await flushPromises();
    expect(result).toMatchObject({ added: 2, updated: 0, cancelled: false });
    expect(dialogStack).toHaveLength(0);
    expect(wrapper.findAll('.jt-table__row--added')).toHaveLength(2);
    expect(wrapper.find('.jt-table__row--updated').exists()).toBe(false);
  });

  it('imports rows from code with importRows(), checking the rules', async () => {
    const wrapper = mountTable({});
    const vm = wrapper.vm as any;
    const result = await vm.importRows([{ id: 2, age: 26 }, { name: 'Dave' }, { name: '' }], {
      confirm: false,
    });
    await flushPromises();
    expect(result).toMatchObject({ added: 1, updated: 1 });
    expect(result.issues).toEqual([{ line: 3, message: 'Name: Name required' }]);
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('Alice');
    expect(wrapper.find('.jt-table__row--updated').text()).toContain('26');
    expect(wrapper.find('.jt-table__row--added').text()).toContain('Dave');
    expect(vm.hasUnsavedChanges).toBe(true);
  });

  it('hands the rows to import-handler instead of importing them', async () => {
    const importHandler = vi.fn();
    const wrapper = mountTable({ importHandler });
    const result = await (wrapper.vm as any).importCsv('id,Name,Age\n1,Bobby,31\n5,Eve,abc\n');
    await flushPromises();
    expect(importHandler).toHaveBeenCalledOnce();
    const [rows, context] = importHandler.mock.calls[0];
    expect(rows).toEqual([{ id: 1, name: 'Bobby', age: 31 }]);
    expect(context).toMatchObject({
      lines: [2],
      mode: 'upsert',
      issues: [{ line: 3, message: 'Age: "abc" is not valid' }],
    });
    expect(result).toMatchObject({ added: 0, updated: 0 });
    expect(wrapper.find('.jt-table__row--updated').exists()).toBe(false);
    expect(wrapper.find('.jt-table__issues').text()).toContain('Line 3');
    expect(wrapper.emitted('import')).toHaveLength(1);
  });

  it('lets import-handler run the built-in import on changed rows', async () => {
    const wrapper = mountTable({
      importHandler: (rows: any[], context: any) =>
        context.apply(
          rows.map((row) => ({ ...row, name: row.name.toUpperCase() })),
          { mode: 'add' },
        ),
    });
    const result = await (wrapper.vm as any).importCsv('Name\ndave\n');
    await flushPromises();
    expect(result).toMatchObject({ added: 1, updated: 0 });
    expect(wrapper.find('.jt-table__row--added').text()).toContain('DAVE');
    expect(wrapper.emitted('import')).toHaveLength(1);
  });

  it('shows the error when import-handler fails', async () => {
    const wrapper = mountTable({
      importHandler: () => Promise.reject(new Error('Server said no')),
    });
    await (wrapper.vm as any).importCsv('Name\nDave\n');
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toContain('Server said no');
  });

  it('exports the visible columns with unsaved changes', async () => {
    const wrapper = mountTable({ batch: true });
    await findButtonByText(wrapper, 'Edit')!.trigger('click');
    await wrapper.find('tbody tr input').setValue('Bobby');
    await findButtonByText(wrapper, 'Save')!.trigger('click');
    const csv = (wrapper.vm as any).exportCsv({ download: false });
    expect(csv).toBe('Name,Age\r\nBobby,30\r\nAlice,25');
  });
});

describe('JtSmartTable parity with JtDataTable', () => {
  it('opens row details from the #expanded slot', async () => {
    const wrapper = mountTable(
      {},
      {
        slots: {
          expanded: `<template #expanded="{ row }"><p class="d">{{ row.name }}</p></template>`,
        },
      },
    );
    await wrapper.find('.jt-table__expand').trigger('click');
    expect(wrapper.find('.jt-table__details .d').text()).toBe('Bob');
  });

  it('hides columns from the Columns menu model', () => {
    const wrapper = mountTable({ columnToggle: true, hiddenColumns: ['age'] });
    expect(wrapper.findAll('thead tr')[0].text()).not.toContain('Age');
  });

  it('emits update:options in server mode', async () => {
    vi.useFakeTimers();
    const wrapper = mountTable({ server: true, totalItems: 40, pagination: true });
    await vi.runAllTimersAsync();
    expect(wrapper.emitted('update:options')?.[0]?.[0]).toMatchObject({ page: 1, pageSize: 10 });
    vi.useRealTimers();
  });

  it('sticks the header and first column', () => {
    const wrapper = mountTable({ stickyHeader: true, stickyFirstColumn: true, maxHeight: '200px' });
    expect(wrapper.find('.jt-table__wrapper--sticky').exists()).toBe(true);
    expect(wrapper.find('thead th').classes()).toContain('jt-table__sticky');
  });
});
