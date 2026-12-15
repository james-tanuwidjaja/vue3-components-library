import { describe, it, expect } from 'vitest';
import { ref } from 'vue';

import { useTableData } from '@/composables/table.composable';
import type { JtTableColumn } from '@/types';

const columns = ref<JtTableColumn[]>([
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age', type: 'number' },
]);
const items = ref(Array.from({ length: 25 }, (_, i) => ({ name: `N${i}`, age: 50 - i })));

describe('useTableData', () => {
  it('pages the sorted rows by default', () => {
    const table = useTableData(columns, items, ref(10));
    expect(table.paged.value).toHaveLength(10);
    expect(table.totalPages.value).toBe(3);
    expect(table.total.value).toBe(25);
  });

  it('returns every row with pagination: false', () => {
    const table = useTableData(columns, items, ref(10), { pagination: false });
    expect(table.paged.value).toHaveLength(25);
  });

  it('leaves the rows to the server in server mode', () => {
    const page = ref(items.value.slice(0, 10));
    const table = useTableData(columns, page, ref(10), { server: true, total: 95 });
    table.filters.name = 'zzz';
    table.toggleSort('age');
    expect(table.paged.value).toEqual(page.value);
    expect(table.total.value).toBe(95);
    expect(table.totalPages.value).toBe(10);
  });
});
