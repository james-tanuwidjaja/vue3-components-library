import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

import type { JtRowKey, JtSortState, JtTableColumn, JtTableOptions } from '@/types';

// Internal building blocks shared by JtDataTable and JtSmartTable, so both tables behave the
// same. They are not part of the public API (src/index.ts does not export them).

/** Show and hide columns; `hidden` is the `v-model:hidden-columns` model. */
export function useColumnToggle(
  columns: Ref<JtTableColumn[]>,
  hidden: Ref<string[]>,
  filters: Record<string, unknown>,
) {
  const open = ref(false);
  const isHidden = (key: string): boolean => hidden.value.includes(key);
  const visibleColumns = computed(() => columns.value.filter((c) => !isHidden(c.key)));

  function toggleColumn(key: string): void {
    hidden.value = isHidden(key) ? hidden.value.filter((k) => k !== key) : [...hidden.value, key];
  }

  // A hidden column's filter would still hide rows without showing why, so it is cleared.
  watch(
    hidden,
    (keys) => {
      for (const key of keys) if (key in filters) delete filters[key];
    },
    { immediate: true },
  );

  return { open, isHidden, visibleColumns, toggleColumn };
}

/**
 * Checkbox selection over `rows` (every filtered row on all pages); `selected` is the
 * `v-model:selected` model of row keys.
 */
export function useRowSelection(
  rows: Ref<any[]>,
  selected: Ref<JtRowKey[]>,
  keyOf: (row: any) => JtRowKey,
  canSelect: (row: any) => boolean = () => true,
) {
  const selectedSet = computed(() => new Set(selected.value));
  const isSelected = (row: any): boolean => selectedSet.value.has(keyOf(row));
  const selectableKeys = computed(() => rows.value.filter(canSelect).map(keyOf));
  const allSelected = computed(
    () =>
      selectableKeys.value.length > 0 &&
      selectableKeys.value.every((k) => selectedSet.value.has(k)),
  );
  const someSelected = computed(() => selectableKeys.value.some((k) => selectedSet.value.has(k)));

  function toggleSelected(row: any): void {
    const key = keyOf(row);
    selected.value = selectedSet.value.has(key)
      ? selected.value.filter((k) => k !== key)
      : [...selected.value, key];
  }

  function toggleAll(): void {
    if (allSelected.value) {
      const keys = new Set(selectableKeys.value);
      selected.value = selected.value.filter((k) => !keys.has(k));
    } else {
      selected.value = [
        ...selected.value,
        ...selectableKeys.value.filter((k) => !selectedSet.value.has(k)),
      ];
    }
  }

  function clearSelection(): void {
    selected.value = [];
  }

  /** The selected rows among `rows`, in table order. */
  const selectedRows = computed(() => rows.value.filter(isSelected));

  return {
    isSelected,
    selectableKeys,
    allSelected,
    someSelected,
    toggleSelected,
    toggleAll,
    clearSelection,
    selectedRows,
  };
}

/** Row details; `expanded` is the `v-model:expanded` model of row keys. */
export function useRowDetails(
  expanded: Ref<JtRowKey[]>,
  keyOf: (row: any) => JtRowKey,
  single: () => boolean,
) {
  const isExpanded = (row: any): boolean => expanded.value.includes(keyOf(row));

  function toggleExpanded(row: any): void {
    const key = keyOf(row);
    if (isExpanded(row)) expanded.value = expanded.value.filter((k) => k !== key);
    else expanded.value = single() ? [key] : [...expanded.value, key];
  }

  return { isExpanded, toggleExpanded };
}

// Clicks on controls inside a row (buttons, links, fields, the checkbox) keep their own meaning.
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [tabindex]';

/** Whether a click on a row landed on the row itself, not on a control or selected text. */
export function isPlainRowClick(event: MouseEvent): boolean {
  const control = (event.target as Element | null)?.closest(INTERACTIVE);
  if (control && (event.currentTarget as Element).contains(control)) return false;
  return !window.getSelection?.()?.toString();
}

// The checkbox and chevron columns are this wide, so the first data column knows its offset.
const CONTROL_WIDTH = 3;

/** Sticky first column: attributes for the control columns and the first data column. */
export function useStickyColumns(sticky: () => boolean, controlCount: Ref<number>) {
  function controlAttrs(position: number) {
    return {
      class: ['jt-table__control', { 'jt-table__sticky': sticky() }],
      style: sticky() ? { left: `${position * CONTROL_WIDTH}rem` } : undefined,
    };
  }

  const firstColumnClass = computed(() =>
    sticky() ? 'jt-table__sticky jt-table__sticky--edge' : undefined,
  );
  const firstColumnStyle = computed(() =>
    sticky() ? { left: `${controlCount.value * CONTROL_WIDTH}rem` } : undefined,
  );

  // The sticky column shows its edge shadow only once rows scroll under it.
  const scrolledX = ref(false);

  function onWrapperScroll(event: Event): void {
    if (!sticky()) return;
    scrolledX.value = (event.target as HTMLElement).scrollLeft > 0;
  }

  return { controlAttrs, firstColumnClass, firstColumnStyle, scrolledX, onWrapperScroll };
}

/**
 * Server mode: call `emit` with the table options when the table mounts and whenever the page,
 * page size, sort or filters change. Changes made together emit once; a filter change waits for
 * `debounce()` ms.
 */
export function useServerOptions(
  state: {
    page: Ref<number>;
    pageSize: Ref<number>;
    sort: Ref<JtSortState>;
    filters: Record<string, unknown>;
  },
  server: () => boolean,
  debounce: () => number,
  emit: (options: JtTableOptions) => void,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let debouncing = false;

  function emitOptions(): void {
    timer = undefined;
    debouncing = false;
    emit({
      page: state.page.value,
      pageSize: state.pageSize.value,
      sort: { ...state.sort.value },
      filters: { ...state.filters },
    });
  }

  function schedule(debounced: boolean): void {
    if (!server()) return;
    // A page reset caused by a filter change waits for the filter's debounce.
    if (!debounced && debouncing) return;
    clearTimeout(timer);
    debouncing = debounced;
    timer = setTimeout(emitOptions, debounced ? debounce() : 0);
  }

  watch([state.page, state.sort, state.pageSize], () => schedule(false));
  watch(state.filters, () => schedule(true));
  onMounted(() => schedule(false));
  onBeforeUnmount(() => clearTimeout(timer));
}

/** The "1-10 of 250" text under a table. */
export function rangeLabel(page: number, pageSize: number, shown: number, total: number): string {
  if (total === 0 || shown === 0) return `0 of ${total}`;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(start + shown - 1, total);
  return `${start}\u2013${end} of ${total}`;
}
