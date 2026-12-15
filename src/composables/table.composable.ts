import { computed, reactive, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue';

import { matchesFilter, compareValues, nextSortDirection } from '@/utils';
import type { JtSortState, JtTableColumn } from '@/types';

export interface UseTableDataOptions {
  /** Slice `sorted` into pages. When false, `paged` holds every row. Defaults to `true`. */
  pagination?: MaybeRefOrGetter<boolean>;
  /**
   * The rows are already filtered, sorted and paged by a server: `filtered`, `sorted` and
   * `paged` return `items` as they are, and `total` sets the page count. Defaults to `false`.
   */
  server?: MaybeRefOrGetter<boolean>;
  /** Total row count on the server, for the page count in server mode. */
  total?: MaybeRefOrGetter<number | undefined>;
}

/**
 * Reactive filtering, sorting, and pagination for a table. Shared by `JtDataTable`
 * and `JtSmartTable`.
 */
export function useTableData(
  columns: Ref<JtTableColumn[]>,
  items: Ref<any[]>,
  pageSize: Ref<number>,
  options: UseTableDataOptions = {},
) {
  const isServer = () => toValue(options.server) ?? false;
  const isPaged = () => toValue(options.pagination) ?? true;

  const filters = reactive<Record<string, unknown>>({});
  const sort = ref<JtSortState>({ key: null, direction: null });
  const page = ref(1);

  const columnByKey = computed(() => {
    const map: Record<string, JtTableColumn> = {};
    for (const column of columns.value) map[column.key] = column;
    return map;
  });

  const filtered = computed(() =>
    isServer()
      ? items.value
      : items.value.filter((row) =>
          columns.value.every((column) =>
            matchesFilter(row?.[column.key], filters[column.key], column.type ?? 'string'),
          ),
        ),
  );

  const sorted = computed(() => {
    if (isServer()) return filtered.value;
    const { key, direction } = sort.value;
    if (!key || !direction) return filtered.value;
    const type = columnByKey.value[key]?.type ?? 'string';
    const factor = direction === 'asc' ? 1 : -1;
    return [...filtered.value].sort((a, b) => compareValues(a?.[key], b?.[key], type) * factor);
  });

  /** Row count across all pages: the server's total in server mode. */
  const total = computed(() =>
    isServer() ? (toValue(options.total) ?? items.value.length) : sorted.value.length,
  );

  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));

  const paged = computed(() => {
    if (isServer() || !isPaged()) return sorted.value;
    const current = Math.min(page.value, totalPages.value);
    const start = (current - 1) * pageSize.value;
    return sorted.value.slice(start, start + pageSize.value);
  });

  function toggleSort(key: string): void {
    if (sort.value.key !== key) {
      sort.value = { key, direction: 'asc' };
      return;
    }
    const direction = nextSortDirection(sort.value.direction);
    sort.value = { key: direction ? key : null, direction };
  }

  /** Clear every column filter. */
  function clearFilters(): void {
    for (const key of Object.keys(filters)) delete filters[key];
  }

  // Reset to the first page when the filter set changes.
  watch(filters, () => {
    page.value = 1;
  });

  return {
    filters,
    sort,
    page,
    filtered,
    sorted,
    paged,
    total,
    totalPages,
    toggleSort,
    clearFilters,
  };
}
