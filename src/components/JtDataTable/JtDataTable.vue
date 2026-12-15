<template>
  <div class="jt-datatable">
    <div v-if="showToolbar" class="jt-table__toolbar">
      <div v-if="selected.length" class="jt-table__bulk">
        <span class="jt-table__bulk-count">{{ selectedCountText }}</span>
        <slot
          name="bulk-actions"
          :selected="selected"
          :rows="selectedRows"
          :clear="clearSelection"
        />
        <JtButton size="sm" variant="text" @click="clearSelection">
          {{ clearSelectionLabel }}
        </JtButton>
      </div>
      <div class="jt-table__tools">
        <JtPopover
          v-if="columnToggle"
          :open="columnsOpen"
          placement="bottom-end"
          :match-width="false"
          @update:open="columnsOpen = $event"
        >
          <template #reference>
            <JtButton
              size="sm"
              variant="outlined"
              aria-haspopup="true"
              :aria-expanded="columnsOpen"
              @click="columnsOpen = !columnsOpen"
            >
              {{ columnsLabel }}
            </JtButton>
          </template>
          <div class="jt-table__columns" @keydown.esc="columnsOpen = false">
            <label v-for="column in columns" :key="column.key" class="jt-table__column-option">
              <input
                type="checkbox"
                class="jt-table__check"
                :checked="!isHidden(column.key)"
                :disabled="!isHidden(column.key) && visibleColumns.length === 1"
                @change="toggleColumn(column.key)"
              />
              {{ column.label }}
            </label>
          </div>
        </JtPopover>
        <JtButton v-if="exportable" size="sm" variant="outlined" @click="exportCsv()">
          {{ exportLabel }}
        </JtButton>
      </div>
    </div>

    <div
      class="jt-table__wrapper"
      :class="{
        'jt-table__wrapper--sticky': stickyHeader,
        'jt-table__wrapper--scrolled-x': scrolledX,
      }"
      :style="maxHeight ? { maxHeight, overflowY: 'auto' } : undefined"
      @scroll.passive="onWrapperScroll"
    >
      <table class="jt-table">
        <thead>
          <tr>
            <th v-if="selectable" v-bind="controlAttrs(0)">
              <input
                type="checkbox"
                class="jt-table__check"
                :checked="allSelected"
                :indeterminate="someSelected && !allSelected"
                :disabled="!selectableKeys.length"
                :aria-label="selectAllLabel"
                @change="toggleAll"
              />
            </th>
            <th v-if="expandable" v-bind="controlAttrs(selectable ? 1 : 0)"></th>
            <th
              v-for="(column, i) in visibleColumns"
              :key="column.key"
              :style="[headerStyle(column), i === 0 ? firstColumnStyle : undefined]"
              :class="[
                { 'jt-table__sortable': isSortable(column) },
                i === 0 ? firstColumnClass : undefined,
              ]"
              :aria-sort="ariaSort(column.key)"
              @click="isSortable(column) && toggleSort(column.key)"
            >
              {{ column.label }}
              <span v-if="isSortable(column)" class="jt-table__sort-icon">
                <JtSortIcon :direction="sortDirection(column.key)" />
              </span>
            </th>
            <th v-if="$slots.actions" style="width: 1%">{{ actionsLabel }}</th>
          </tr>

          <tr v-if="showFilters" class="jt-table__filters">
            <td v-if="selectable" v-bind="controlAttrs(0)"></td>
            <td v-if="expandable" v-bind="controlAttrs(selectable ? 1 : 0)"></td>
            <td
              v-for="(column, i) in visibleColumns"
              :key="column.key"
              :style="i === 0 ? firstColumnStyle : undefined"
              :class="i === 0 ? firstColumnClass : undefined"
            >
              <JtTableFilterCell
                v-if="column.filterable !== false"
                :column="column"
                :model-value="filters[column.key]"
                @update:model-value="filters[column.key] = $event"
              />
            </td>
            <td v-if="$slots.actions"></td>
          </tr>
        </thead>

        <tbody>
          <template v-if="loading">
            <tr v-for="n in pageSize" :key="`sk-${n}`">
              <td v-for="c in controlCount" :key="`c-${c}`" v-bind="controlAttrs(c - 1)"></td>
              <td v-for="column in visibleColumns" :key="column.key">
                <JtSkeleton variant="text" width="80%" />
              </td>
              <td v-if="$slots.actions"><JtSkeleton variant="text" width="2rem" /></td>
            </tr>
          </template>

          <template v-else-if="paged.length">
            <template v-for="(row, index) in paged" :key="keyOf(row)">
              <tr
                :class="{
                  'jt-table__row--expandable': expandable,
                  'jt-table__row--expanded': isExpanded(row),
                  'jt-table__row--selected': isSelected(row),
                }"
                :aria-selected="selectable ? isSelected(row) : undefined"
                @click="onRowClick($event, row)"
              >
                <td v-if="selectable" v-bind="controlAttrs(0)">
                  <input
                    type="checkbox"
                    class="jt-table__check"
                    :checked="isSelected(row)"
                    :aria-label="selectRowLabel"
                    @change="toggleSelected(row)"
                  />
                </td>
                <td v-if="expandable" v-bind="controlAttrs(selectable ? 1 : 0)">
                  <button
                    type="button"
                    class="jt-table__expand"
                    :aria-expanded="isExpanded(row)"
                    :aria-label="expandLabel"
                    @click="toggleExpanded(row)"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      aria-hidden="true"
                    >
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                </td>
                <td
                  v-for="(column, i) in visibleColumns"
                  :key="column.key"
                  :style="i === 0 ? firstColumnStyle : undefined"
                  :class="[
                    i === 0 ? firstColumnClass : undefined,
                    { 'jt-table__cell--nowrap': column.type === 'date' },
                  ]"
                >
                  <slot
                    :name="column.key"
                    :row="row"
                    :value="row[column.key]"
                    :column="column"
                    :index="index"
                  >
                    <slot
                      :name="`cell:${column.key}`"
                      :row="row"
                      :value="row[column.key]"
                      :column="column"
                      :index="index"
                    >
                      {{ formatCellValue(row[column.key], column, row) }}
                    </slot>
                  </slot>
                </td>
                <td v-if="$slots.actions">
                  <div class="jt-table__actions">
                    <slot name="actions" :row="row" :index="index" />
                  </div>
                </td>
              </tr>
              <tr v-if="expandable && isExpanded(row)" class="jt-table__details">
                <td :colspan="colspan">
                  <slot
                    name="expanded"
                    :row="row"
                    :index="index"
                    :collapse="() => toggleExpanded(row)"
                  />
                </td>
              </tr>
            </template>
          </template>

          <tr v-else>
            <td :colspan="colspan" class="jt-table__empty">
              <slot name="empty" :filtered="isFiltered" :clear-filters="clearFilters">
                {{ noDataText }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination && !loading" class="jt-table__footer">
      <span class="jt-pagination">{{ rangeText }}</span>
      <JtTablePagination v-model="page" :total-pages="totalPages" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRef, watch } from 'vue';

import JtButton from '../JtButton/JtButton.vue';
import JtSkeleton from '../JtSkeleton/JtSkeleton.vue';
import JtPopover from '../internal/JtPopover.vue';
import JtSortIcon from '../internal/JtSortIcon.vue';
import JtTableFilterCell from '../internal/JtTableFilterCell.vue';
import JtTablePagination from '../internal/JtTablePagination.vue';
import { useTableData } from '@/composables';
import { downloadCsv, formatCellValue, toCsv } from '@/utils';
import type {
  JtRowKey,
  JtSortDirection,
  JtTableColumn,
  JtTableExportOptions,
  JtTableOptions,
} from '@/types';

const props = withDefaults(
  defineProps<{
    columns: JtTableColumn[];
    items?: any[];
    /** Stable row key property. Defaults to `'id'`, falling back to the row's position in `items`. */
    itemKey?: string;
    /** Show the per-column filter row. Defaults to `true`. */
    filterable?: boolean;
    /** Enable pagination. Defaults to `true`; `false` shows every row. */
    pagination?: boolean;
    /** Rows per page. Defaults to `10`. */
    pageSize?: number;
    loading?: boolean;
    noDataText?: string;
    actionsLabel?: string;
    /** Add a checkbox column; the checked row keys are `v-model:selected`. */
    selectable?: boolean;
    /** Only one row's details open at a time. */
    singleExpand?: boolean;
    /**
     * `items` is one page that your API already filtered and sorted: the table emits
     * `update:options` instead of filtering, sorting and paging itself.
     */
    server?: boolean;
    /** Row count on the server, for the page count and range text in server mode. */
    totalItems?: number;
    /** Wait this long (ms) after the last filter change before emitting `update:options`. */
    filterDebounce?: number;
    /** Show a Columns menu above the table to show and hide columns. */
    columnToggle?: boolean;
    /** Show an Export CSV button above the table. */
    exportable?: boolean;
    /** File name for the Export CSV button and `exportCsv()`. */
    exportFilename?: string;
    /** Keep the header row in view while the table scrolls (set `maxHeight`). */
    stickyHeader?: boolean;
    /** Keep the first column (and the checkbox and chevron columns) in view while scrolling sideways. */
    stickyFirstColumn?: boolean;
    /** Height (CSS) at which the table body scrolls, e.g. `'400px'`. */
    maxHeight?: string;
    columnsLabel?: string;
    exportLabel?: string;
    /** `{count}` is replaced with the number of selected rows. */
    selectedText?: string;
    clearSelectionLabel?: string;
    selectAllLabel?: string;
    selectRowLabel?: string;
    expandLabel?: string;
  }>(),
  {
    items: () => [],
    itemKey: 'id',
    filterable: true,
    pagination: true,
    pageSize: 10,
    noDataText: 'No data',
    actionsLabel: 'Actions',
    filterDebounce: 300,
    exportFilename: 'export.csv',
    columnsLabel: 'Columns',
    exportLabel: 'Export CSV',
    selectedText: '{count} selected',
    clearSelectionLabel: 'Clear',
    selectAllLabel: 'Select all rows',
    selectRowLabel: 'Select row',
    expandLabel: 'Show details',
  },
);

const emit = defineEmits<{
  /** Server mode: the page, page size, sort or filters changed; load `items` for them. */
  'update:options': [options: JtTableOptions];
}>();

/** Keys of the checked rows. */
const selected = defineModel<JtRowKey[]>('selected', { default: () => [] });
/** Keys of the rows whose details are open. */
const expanded = defineModel<JtRowKey[]>('expanded', { default: () => [] });
/** Keys of the hidden columns. */
const hiddenColumns = defineModel<string[]>('hiddenColumns', { default: () => [] });

type CellSlotProps = { row: any; value: any; column: JtTableColumn; index: number };

const slots = defineSlots<
  {
    actions?: (props: { row: any; index: number }) => any;
    /**
     * Replaces `noDataText` when there are no rows. `filtered` is true when rows exist but the
     * filters hide them all; `clearFilters()` clears the filters.
     */
    empty?: (props: { filtered: boolean; clearFilters: () => void }) => any;
    /** The details area under a row. Giving this slot makes rows expandable. */
    expanded?: (props: { row: any; index: number; collapse: () => void }) => any;
    /** Shown above the table while rows are selected. `rows` are the selected rows in `items`. */
    'bulk-actions'?: (props: { selected: JtRowKey[]; rows: any[]; clear: () => void }) => any;
  } & Record<string, ((props: CellSlotProps) => any) | undefined>
>();

const columns = toRef(props, 'columns');
const items = toRef(props, 'items');
const pageSize = toRef(props, 'pageSize');

const { filters, sort, page, sorted, paged, total, totalPages, toggleSort, clearFilters } =
  useTableData(columns, items, pageSize, {
    pagination: () => props.pagination,
    server: () => props.server,
    total: () => props.totalItems,
  });

const expandable = computed(() => !!slots.expanded);
const controlCount = computed(() => Number(props.selectable) + Number(expandable.value));

// ---- Columns ----------------------------------------------------------------------------------

const columnsOpen = ref(false);
const isHidden = (key: string): boolean => hiddenColumns.value.includes(key);
const visibleColumns = computed(() => columns.value.filter((c) => !isHidden(c.key)));

function toggleColumn(key: string): void {
  hiddenColumns.value = isHidden(key)
    ? hiddenColumns.value.filter((k) => k !== key)
    : [...hiddenColumns.value, key];
}

// A hidden column's filter would still hide rows without showing why, so it is cleared.
watch(
  hiddenColumns,
  (keys) => {
    for (const key of keys) if (key in filters) delete filters[key];
  },
  { immediate: true },
);

const showFilters = computed(
  () => props.filterable && visibleColumns.value.some((c) => c.filterable !== false),
);
const colspan = computed(
  () => controlCount.value + visibleColumns.value.length + (slots.actions ? 1 : 0),
);
const showToolbar = computed(
  () => props.columnToggle || props.exportable || (props.selectable && selected.value.length > 0),
);

// ---- Sticky columns ---------------------------------------------------------------------------

// The checkbox and chevron columns are this wide, so the first data column knows its offset.
const CONTROL_WIDTH = 3;

function controlAttrs(position: number) {
  return {
    class: ['jt-table__control', { 'jt-table__sticky': props.stickyFirstColumn }],
    style: props.stickyFirstColumn ? { left: `${position * CONTROL_WIDTH}rem` } : undefined,
  };
}

const firstColumnClass = computed(() =>
  props.stickyFirstColumn ? 'jt-table__sticky jt-table__sticky--edge' : undefined,
);
const firstColumnStyle = computed(() =>
  props.stickyFirstColumn ? { left: `${controlCount.value * CONTROL_WIDTH}rem` } : undefined,
);

// The sticky column shows its edge shadow only once rows scroll under it.
const scrolledX = ref(false);

function onWrapperScroll(event: Event): void {
  if (!props.stickyFirstColumn) return;
  scrolledX.value = (event.target as HTMLElement).scrollLeft > 0;
}

// ---- Rows -------------------------------------------------------------------------------------

function keyOf(row: any): JtRowKey {
  return row?.[props.itemKey] ?? props.items.indexOf(row);
}

const isFiltered = computed(() =>
  props.server
    ? items.value.length === 0 &&
      Object.values(filters).some((v) => v !== null && v !== undefined && v !== '')
    : items.value.length > 0 && sorted.value.length === 0,
);

const isSortable = (column: JtTableColumn): boolean => column.sortable !== false;

function headerStyle(column: JtTableColumn) {
  // Headers stay left-aligned even when cells are aligned otherwise.
  return { width: column.width };
}

function sortDirection(key: string): JtSortDirection {
  return sort.value.key === key ? sort.value.direction : null;
}

function ariaSort(key: string) {
  const direction = sortDirection(key);
  return direction ? (direction === 'asc' ? 'ascending' : 'descending') : undefined;
}

// ---- Selection --------------------------------------------------------------------------------

const selectedSet = computed(() => new Set(selected.value));
const isSelected = (row: any): boolean => selectedSet.value.has(keyOf(row));

/** Every filtered row (all pages); in server mode, the rows of the loaded page. */
const selectableKeys = computed(() => sorted.value.map(keyOf));
const allSelected = computed(
  () =>
    selectableKeys.value.length > 0 && selectableKeys.value.every((k) => selectedSet.value.has(k)),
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

/** The selected rows that are in `items`, in table order. */
const selectedRows = computed(() => sorted.value.filter(isSelected));
const selectedCountText = computed(() =>
  props.selectedText.replace('{count}', String(selected.value.length)),
);

// ---- Row details ------------------------------------------------------------------------------

const isExpanded = (row: any): boolean => expanded.value.includes(keyOf(row));

function toggleExpanded(row: any): void {
  const key = keyOf(row);
  if (isExpanded(row)) expanded.value = expanded.value.filter((k) => k !== key);
  else expanded.value = props.singleExpand ? [key] : [...expanded.value, key];
}

// Clicks on controls inside the row (buttons, links, fields, the checkbox) keep their own meaning.
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [tabindex]';

function onRowClick(event: MouseEvent, row: any): void {
  if (!expandable.value) return;
  const control = (event.target as Element | null)?.closest(INTERACTIVE);
  if (control && (event.currentTarget as Element).contains(control)) return;
  // Selecting text in a cell is not a click on the row.
  if (window.getSelection?.()?.toString()) return;
  toggleExpanded(row);
}

// ---- Server mode ------------------------------------------------------------------------------

let timer: ReturnType<typeof setTimeout> | undefined;
let debouncing = false;

function emitOptions(): void {
  timer = undefined;
  debouncing = false;
  emit('update:options', {
    page: page.value,
    pageSize: pageSize.value,
    sort: { ...sort.value },
    filters: { ...filters },
  });
}

/** Emit once for changes made together; a filter change waits for `filterDebounce`. */
function schedule(debounce: boolean): void {
  if (!props.server) return;
  // A page reset caused by a filter change waits for the filter's debounce.
  if (!debounce && debouncing) return;
  clearTimeout(timer);
  debouncing = debounce;
  timer = setTimeout(emitOptions, debounce ? props.filterDebounce : 0);
}

watch([page, sort, pageSize], () => schedule(false));
watch(filters, () => schedule(true));
onMounted(() => schedule(false));
onBeforeUnmount(() => clearTimeout(timer));

// ---- Footer and export ------------------------------------------------------------------------

const rangeText = computed(() => {
  if (total.value === 0 || paged.value.length === 0) return `0 of ${total.value}`;
  const current = Math.min(page.value, totalPages.value);
  const start = (current - 1) * pageSize.value + 1;
  const end = Math.min(start + paged.value.length - 1, total.value);
  return `${start}\u2013${end} of ${total.value}`;
});

/**
 * Build a CSV of the visible columns with their displayed values and download it. `rows: 'all'`
 * (the default) takes every filtered row in sort order (in server mode, the loaded page);
 * `'selected'` only the selected ones. Returns the CSV text.
 */
function exportCsv(options: JtTableExportOptions = {}): string {
  const rows = options.rows === 'selected' ? selectedRows.value : sorted.value;
  const csv = toCsv(visibleColumns.value, rows);
  if (options.download !== false) downloadCsv(csv, options.filename ?? props.exportFilename);
  return csv;
}

defineExpose({ exportCsv, clearSelection, clearFilters });
</script>
