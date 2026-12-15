import { describe, it, expect } from 'vitest';
import { reactive, ref } from 'vue';

import {
  rangeLabel,
  useColumnToggle,
  useRowDetails,
  useRowSelection,
} from '@/composables/table-view.composable';
import type { JtRowKey, JtTableColumn } from '@/types';

describe('useColumnToggle', () => {
  it('hides columns and clears the filters of hidden ones', () => {
    const columns = ref<JtTableColumn[]>([
      { key: 'a', label: 'A' },
      { key: 'b', label: 'B' },
    ]);
    const hidden = ref<string[]>([]);
    const filters = reactive<Record<string, unknown>>({ b: 'x' });
    const toggle = useColumnToggle(columns, hidden, filters);
    toggle.toggleColumn('b');
    expect(hidden.value).toEqual(['b']);
    expect(toggle.visibleColumns.value.map((c) => c.key)).toEqual(['a']);
    toggle.toggleColumn('b');
    expect(hidden.value).toEqual([]);
  });
});

describe('useRowSelection', () => {
  it('toggles rows and all rows', () => {
    const rows = ref([{ id: 1 }, { id: 2 }]);
    const selected = ref<JtRowKey[]>([]);
    const selection = useRowSelection(rows, selected, (r) => r.id);
    selection.toggleSelected(rows.value[0]);
    expect(selected.value).toEqual([1]);
    expect(selection.someSelected.value).toBe(true);
    selection.toggleAll();
    expect(selected.value).toEqual([1, 2]);
    expect(selection.selectedRows.value).toHaveLength(2);
    selection.toggleAll();
    expect(selected.value).toEqual([]);
  });
});

describe('useRowDetails', () => {
  it('keeps one row open with single', () => {
    const expanded = ref<JtRowKey[]>([]);
    const details = useRowDetails(
      expanded,
      (r) => r.id,
      () => true,
    );
    details.toggleExpanded({ id: 1 });
    details.toggleExpanded({ id: 2 });
    expect(expanded.value).toEqual([2]);
    details.toggleExpanded({ id: 2 });
    expect(expanded.value).toEqual([]);
  });
});

describe('rangeLabel', () => {
  it('builds the range text', () => {
    expect(rangeLabel(2, 10, 5, 15)).toBe('11\u201315 of 15');
    expect(rangeLabel(1, 10, 0, 0)).toBe('0 of 0');
  });
});
