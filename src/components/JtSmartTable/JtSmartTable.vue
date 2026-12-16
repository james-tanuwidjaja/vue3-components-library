<template>
  <div class="jt-smarttable">
    <div v-if="showToolbar" class="jt-table__toolbar">
      <div v-if="selectable && selected.length" class="jt-table__bulk">
        <span class="jt-table__bulk-count">{{ selectedCountText }}</span>
        <slot
          name="bulk-actions"
          :selected="selected"
          :rows="selectedRows"
          :clear="clearSelection"
        />
        <JtButton
          v-if="deletable"
          size="sm"
          variant="outlined"
          color="danger"
          :disabled="busy || !deletableSelected.length"
          @click="deleteSelected"
        >
          {{ deleteSelectedLabel }}
        </JtButton>
        <JtButton size="sm" variant="text" @click="clearSelection">
          {{ clearSelectionLabel }}
        </JtButton>
      </div>
      <div v-if="pendingCount" class="jt-table__bulk jt-table__changes">
        <span class="jt-table__bulk-count">{{ pendingCountText }}</span>
        <JtButton
          size="sm"
          :loading="savingAll"
          :disabled="busy && !savingAll"
          @click="saveAllRows"
        >
          {{ saveAllLabel }}
        </JtButton>
        <JtButton size="sm" variant="text" :disabled="busy" @click="discardAll">
          {{ discardLabel }}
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
          <div class="jt-table__columns" @keydown.esc.prevent="columnsOpen = false">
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
        <template v-if="importable">
          <JtButton size="sm" variant="outlined" :disabled="busy" @click="fileInput?.click()">
            {{ importLabel }}
          </JtButton>
          <input
            ref="fileInput"
            type="file"
            accept=".csv,text/csv"
            hidden
            data-jt-import
            @change="onFilePicked"
          />
        </template>
        <JtButton v-if="exportable" size="sm" variant="outlined" @click="exportCsv()">
          {{ exportLabel }}
        </JtButton>
        <JtButton v-if="addable" size="sm" :disabled="busy" @click="startAdd()">
          {{ addLabel }}
        </JtButton>
      </div>
    </div>

    <div v-if="tableError" class="jt-table__notice jt-table__notice--error" role="alert">
      <span>{{ tableError }}</span>
      <button
        type="button"
        class="jt-table__notice-close"
        :aria-label="dismissLabel"
        @click="tableError = ''"
      >
        &times;
      </button>
    </div>
    <div v-if="importIssues.length" class="jt-table__notice" role="status">
      <div>
        <strong>{{ importIssuesHeading }}</strong>
        <ul class="jt-table__issues">
          <li v-for="issue in importIssues" :key="issue.line">
            {{ lineText(issue.line) }}: {{ issue.message }}
          </li>
        </ul>
      </div>
      <button
        type="button"
        class="jt-table__notice-close"
        :aria-label="dismissLabel"
        @click="importIssues = []"
      >
        &times;
      </button>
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
              :style="[{ width: column.width }, i === 0 ? firstColumnStyle : undefined]"
              :class="[
                { 'jt-table__sortable': isSortable(column) },
                i === 0 ? firstColumnClass : undefined,
              ]"
              :aria-sort="ariaSort(column.key)"
              @click="isSortable(column) && onSort(column.key)"
            >
              {{ column.label }}
              <span v-if="isSortable(column)" class="jt-table__sort-icon">
                <JtSortIcon :direction="sortDirection(column.key)" />
              </span>
            </th>
            <th style="width: 1%">{{ actionsLabel }}</th>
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
                @update:model-value="onFilter(column.key, $event)"
              />
            </td>
            <td></td>
          </tr>
        </thead>

        <tbody ref="body">
          <!-- Add row -->
          <template v-if="isAdding">
            <tr class="jt-table__row--editing" @keydown="onEditKeydown">
              <td v-for="c in controlCount" :key="`c-${c}`" v-bind="controlAttrs(c - 1)"></td>
              <td
                v-for="(column, i) in visibleColumns"
                :key="column.key"
                :style="i === 0 ? firstColumnStyle : undefined"
                :class="i === 0 ? firstColumnClass : undefined"
              >
                <template v-if="column.editable !== false">
                  <slot :name="`edit:${column.key}`" v-bind="editSlotProps(column, true)">
                    <JtTableEditCell
                      :column="column"
                      :model-value="draft[column.key]"
                      :error="errors[column.key]"
                      @update:model-value="draft[column.key] = $event"
                    />
                  </slot>
                </template>
              </td>
              <td>
                <div class="jt-table__actions">
                  <JtButton size="sm" :loading="saving" @click="saveRow">{{ saveLabel }}</JtButton>
                  <JtButton size="sm" variant="text" :disabled="saving" @click="cancel">
                    {{ cancelLabel }}
                  </JtButton>
                </div>
              </td>
            </tr>
            <tr v-if="rowError" class="jt-table__row-error">
              <td :colspan="colspan" role="alert">{{ rowError }}</td>
            </tr>
          </template>

          <template v-if="loading">
            <tr v-for="n in pageSize" :key="`sk-${n}`">
              <td v-for="c in controlCount" :key="`c-${c}`" v-bind="controlAttrs(c - 1)"></td>
              <td v-for="column in visibleColumns" :key="column.key">
                <JtSkeleton variant="text" width="80%" />
              </td>
              <td><JtSkeleton variant="text" width="3rem" /></td>
            </tr>
          </template>

          <template v-else-if="paged.length">
            <template v-for="(row, index) in paged" :key="keyOf(row)">
              <tr
                v-if="isEditingRow(row)"
                class="jt-table__row--editing"
                :class="rowClass(row)"
                @keydown="onEditKeydown"
              >
                <td v-if="selectable" v-bind="controlAttrs(0)"></td>
                <td v-if="expandable" v-bind="controlAttrs(selectable ? 1 : 0)"></td>
                <td
                  v-for="(column, i) in visibleColumns"
                  :key="column.key"
                  :style="i === 0 ? firstColumnStyle : undefined"
                  :class="[
                    i === 0 ? firstColumnClass : undefined,
                    { 'jt-table__cell--money': column.type === 'money' },
                  ]"
                >
                  <slot
                    v-if="column.editable !== false"
                    :name="`edit:${column.key}`"
                    v-bind="editSlotProps(column, false)"
                  >
                    <JtTableEditCell
                      :column="column"
                      :model-value="draft[column.key]"
                      :error="errors[column.key]"
                      @update:model-value="draft[column.key] = $event"
                    />
                  </slot>
                  <template v-else>{{ cellText(row, column) }}</template>
                </td>
                <td>
                  <div class="jt-table__actions">
                    <JtButton size="sm" :loading="saving" @click="saveRow">
                      {{ saveLabel }}
                    </JtButton>
                    <JtButton size="sm" variant="text" :disabled="saving" @click="cancel">
                      {{ cancelLabel }}
                    </JtButton>
                  </div>
                </td>
              </tr>

              <tr
                v-else
                :class="[
                  rowClass(row),
                  {
                    'jt-table__row--expandable': expandable,
                    'jt-table__row--expanded': isExpanded(row),
                    'jt-table__row--selected': isSelected(row),
                  },
                ]"
                :aria-selected="selectable ? isSelected(row) : undefined"
                @click="onRowClick($event, row)"
                @dblclick="onRowDblclick($event, row)"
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
                    {
                      'jt-table__cell--nowrap': column.type === 'date',
                      'jt-table__cell--money': column.type === 'money',
                    },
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
                      {{ cellText(row, column) }}
                    </slot>
                  </slot>
                </td>
                <td>
                  <div class="jt-table__actions">
                    <template v-if="stateOf(row) === 'deleted'">
                      <JtButton size="sm" variant="text" :disabled="busy" @click="revert(row)">
                        {{ revertLabel }}
                      </JtButton>
                    </template>
                    <template v-else>
                      <JtButton
                        v-if="editable"
                        size="sm"
                        variant="text"
                        :disabled="busy || !canEditRow(row)"
                        @click="startEdit(row)"
                      >
                        {{ editLabel }}
                      </JtButton>
                      <JtButton
                        v-if="duplicable && addable"
                        size="sm"
                        variant="text"
                        :disabled="busy"
                        @click="startAdd(row)"
                      >
                        {{ duplicateLabel }}
                      </JtButton>
                      <JtButton
                        v-if="stateOf(row)"
                        size="sm"
                        variant="text"
                        :disabled="busy"
                        @click="revert(row)"
                      >
                        {{ revertLabel }}
                      </JtButton>
                      <JtButton
                        v-if="deletable"
                        size="sm"
                        variant="text"
                        :disabled="busy || !canDeleteRow(row)"
                        @click="removeRow(row)"
                      >
                        {{ deleteLabel }}
                      </JtButton>
                    </template>
                  </div>
                </td>
              </tr>

              <tr v-if="rowMessage(row)" class="jt-table__row-error">
                <td :colspan="colspan" role="alert">{{ rowMessage(row) }}</td>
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

          <tr v-else-if="!isAdding">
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
      <JtTablePagination
        :model-value="page"
        :total-pages="totalPages"
        @update:model-value="onPage"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  toRaw,
  toRef,
  useTemplateRef,
  watch,
} from 'vue';

import JtButton from '../JtButton/JtButton.vue';
import JtSkeleton from '../JtSkeleton/JtSkeleton.vue';
import JtPopover from '../internal/JtPopover.vue';
import JtSortIcon from '../internal/JtSortIcon.vue';
import JtTableFilterCell from '../internal/JtTableFilterCell.vue';
import JtTableEditCell from '../internal/JtTableEditCell.vue';
import JtTablePagination from '../internal/JtTablePagination.vue';
import {
  confirm,
  isPlainRowClick,
  notify,
  rangeLabel,
  useColumnToggle,
  useJtConfig,
  useRowDetails,
  useRowSelection,
  useServerOptions,
  useStickyColumns,
  useTableData,
} from '@/composables';
import {
  deepClone,
  deepEqual,
  downloadCsv,
  formatCellValue,
  parseCellValue,
  parseCsv,
  toCsv,
} from '@/utils';
import type {
  JtImportHandler,
  JtImportIssue,
  JtImportMode,
  JtImportOptions,
  JtImportResult,
  JtRowErrors,
  JtRowKey,
  JtSmartTableBatchError,
  JtSmartTableChanges,
  JtSmartTableDeleteMode,
  JtSmartTableSaveContext,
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
    filterable?: boolean;
    pagination?: boolean;
    pageSize?: number;
    loading?: boolean;
    addable?: boolean;
    editable?: boolean;
    deletable?: boolean;
    /** Add a Duplicate button to each row that copies it into the Add form. */
    duplicable?: boolean;
    /**
     * Saves a row through your API. While its promise runs the Save button shows a spinner; if it
     * rejects, the row stays in edit mode and shows the error (`JtSmartTableSaveError`). A
     * resolved object (e.g. the row with its new id) replaces the edited values.
     */
    save?: (row: any, context: JtSmartTableSaveContext) => unknown;
    /** Deletes rows through your API, one or several (bulk delete). If it rejects, they stay. */
    remove?: (rows: any[]) => unknown;
    /**
     * Saves all pending changes through your API in one call. Reject with a
     * `JtSmartTableBatchError` to show errors per row; resolve with `{ added, updated }` rows from
     * the server (same positions) to replace the saved values, e.g. with new ids.
     */
    saveAll?: (changes: JtSmartTableChanges) => unknown;
    /** Saving a row keeps it as a pending change, sent with Save all (or discarded). */
    batch?: boolean;
    /** `'confirm'` (default) asks before deleting; `'undo'` deletes at once with Undo in a toast. */
    deleteMode?: JtSmartTableDeleteMode;
    /** Values a new row starts with, or a function that returns them (e.g. today's date). */
    defaultRow?: Record<string, any> | (() => Record<string, any>);
    /** Return `false` to lock a row against editing, e.g. an archived one. */
    canEdit?: (row: any) => boolean;
    /** Return `false` to lock a row against deleting. */
    canDelete?: (row: any) => boolean;
    /** Add a checkbox column; the checked row keys are `v-model:selected`. */
    selectable?: boolean;
    /** Only one row's details open at a time. */
    singleExpand?: boolean;
    /** `items` is one page that your API already filtered and sorted (emits `update:options`). */
    server?: boolean;
    /** Row count on the server, for the page count and range text in server mode. */
    totalItems?: number;
    /** Wait this long (ms) after the last filter change before emitting `update:options`. */
    filterDebounce?: number;
    /** Show a Columns menu above the table to show and hide columns. */
    columnToggle?: boolean;
    /** Show an Export CSV button above the table. */
    exportable?: boolean;
    /** Show an Import CSV button above the table. */
    importable?: boolean;
    /** How an import matches rows by `item-key`: update or add (default), add only, or update only. */
    importMode?: JtImportMode;
    /**
     * Take over imports: gets the rows read from the CSV instead of the table importing them.
     * `context.apply()` runs the built-in import.
     */
    importHandler?: JtImportHandler;
    /** File name for the Export CSV button and `exportCsv()`. */
    exportFilename?: string;
    /** Keep the header row in view while the table scrolls (set `maxHeight`). */
    stickyHeader?: boolean;
    /** Keep the first column (and the checkbox and chevron columns) in view while scrolling sideways. */
    stickyFirstColumn?: boolean;
    /** Height (CSS) at which the table body scrolls, e.g. `'400px'`. */
    maxHeight?: string;
    noDataText?: string;
    actionsLabel?: string;
    addLabel?: string;
    editLabel?: string;
    deleteLabel?: string;
    saveLabel?: string;
    cancelLabel?: string;
    duplicateLabel?: string;
    revertLabel?: string;
    saveAllLabel?: string;
    discardLabel?: string;
    deleteSelectedLabel?: string;
    importLabel?: string;
    exportLabel?: string;
    columnsLabel?: string;
    undoLabel?: string;
    dismissLabel?: string;
    /** `{count}` is replaced with the number of selected rows. */
    selectedText?: string;
    /** `{count}` is replaced with the number of pending changes. */
    pendingText?: string;
    clearSelectionLabel?: string;
    selectAllLabel?: string;
    selectRowLabel?: string;
    expandLabel?: string;
    /** Asked before an action throws away unsaved input. */
    discardText?: string;
    /** Asked before Discard throws away every pending change. */
    discardAllText?: string;
    deleteText?: string;
    /** `{count}` is replaced with the number of rows. */
    deleteSelectedText?: string;
    revertText?: string;
    /** `{count}` is replaced with the number of existing rows the import would update. */
    importReplaceText?: string;
    /** Heading of the list of lines an import skipped; `{count}` is their number. */
    importIssuesText?: string;
    /** `{column}` and `{value}` are replaced. */
    importInvalidText?: string;
    /** For a row an update-only import skipped; `{value}` is replaced with its key. */
    importUnknownText?: string;
    /** `{line}` is replaced with the line number. */
    lineLabel?: string;
    /** `{count}` is replaced with the number of rows (the Undo toast). */
    deletedText?: string;
    /** Shown when a save or delete fails without its own message. */
    errorText?: string;
  }>(),
  {
    items: () => [],
    itemKey: 'id',
    filterable: true,
    pagination: true,
    pageSize: 10,
    addable: true,
    editable: true,
    deletable: true,
    save: undefined,
    remove: undefined,
    saveAll: undefined,
    deleteMode: 'confirm',
    defaultRow: undefined,
    canEdit: undefined,
    canDelete: undefined,
    filterDebounce: 300,
    exportFilename: 'export.csv',
    noDataText: 'No data',
    actionsLabel: 'Actions',
    addLabel: '+ Add',
    editLabel: 'Edit',
    deleteLabel: 'Delete',
    saveLabel: 'Save',
    cancelLabel: 'Cancel',
    duplicateLabel: 'Duplicate',
    revertLabel: 'Revert',
    saveAllLabel: 'Save all',
    discardLabel: 'Discard',
    deleteSelectedLabel: 'Delete selected',
    importLabel: 'Import CSV',
    exportLabel: 'Export CSV',
    columnsLabel: 'Columns',
    undoLabel: 'Undo',
    dismissLabel: 'Dismiss',
    selectedText: '{count} selected',
    pendingText: '{count} unsaved changes',
    clearSelectionLabel: 'Clear',
    selectAllLabel: 'Select all rows',
    selectRowLabel: 'Select row',
    expandLabel: 'Show details',
    discardText: 'You have unsaved changes. Discard them?',
    discardAllText: 'Discard all unsaved changes?',
    deleteText: 'Delete this row?',
    deleteSelectedText: 'Delete {count} rows?',
    revertText: 'Undo your changes to this row?',
    importMode: 'upsert',
    importReplaceText: '{count} imported rows have the same key as existing rows. Update them?',
    importIssuesText: '{count} lines were not imported',
    importInvalidText: '{column}: "{value}" is not valid',
    importUnknownText: 'No row has the key "{value}"',
    lineLabel: 'Line {line}',
    deletedText: '{count} deleted',
    errorText: 'Something went wrong. Please try again.',
  },
);

const emit = defineEmits<{
  'update:items': [items: any[]];
  add: [row: any];
  update: [row: any];
  delete: [row: any];
  /** Server mode: the page, page size, sort or filters changed; load `items` for them. */
  'update:options': [options: JtTableOptions];
  /** An import finished (also when lines were skipped, and when a handler took it over). */
  import: [result: JtImportResult];
}>();

/** Keys of the checked rows. */
const selected = defineModel<JtRowKey[]>('selected', { default: () => [] });
/** Keys of the rows whose details are open. */
const expanded = defineModel<JtRowKey[]>('expanded', { default: () => [] });
/** Keys of the hidden columns. */
const hiddenColumns = defineModel<string[]>('hiddenColumns', { default: () => [] });

type CellSlotProps = { row: any; value: any; column: JtTableColumn; index: number };
/** Props of the `#edit:<column key>` slots. `update(value)` sets the field. */
type EditSlotProps = {
  row: Record<string, any>;
  value: any;
  update: (value: any) => void;
  error: string;
  column: JtTableColumn;
  isNew: boolean;
};

const slots = defineSlots<
  {
    empty?: (props: { filtered: boolean; clearFilters: () => void }) => any;
    expanded?: (props: { row: any; index: number; collapse: () => void }) => any;
    'bulk-actions'?: (props: { selected: JtRowKey[]; rows: any[]; clear: () => void }) => any;
  } & Record<string, ((props: CellSlotProps) => any) | undefined> & {
      [key: `edit:${string}`]: ((props: EditSlotProps) => any) | undefined;
    }
>();

const config = useJtConfig();
const columns = toRef(props, 'columns');
const pageSize = toRef(props, 'pageSize');

// ---- Rows and pending changes -----------------------------------------------------------------

type PendingKind = 'added' | 'updated' | 'deleted';
interface Pending {
  kind: PendingKind;
  /** The row as it will be saved (for `deleted`, the saved row). */
  row: any;
}

/** Keys for rows the table creates (new rows, changed copies) that have no `itemKey` value. */
const rowKeys = new WeakMap<object, JtRowKey>();
let sequence = 0;

function keyOf(row: any): JtRowKey {
  return row?.[props.itemKey] ?? rowKeys.get(toRaw(row)) ?? props.items.indexOf(row);
}

/** Unsaved changes by row key, in the order they were made. */
const pending = reactive(new Map<JtRowKey, Pending>());
const pendingCount = computed(() => pending.size);

/** Saved rows with pending changes applied; new rows first so they are easy to find. */
const workingRows = computed(() => {
  const added: any[] = [];
  for (const entry of pending.values()) if (entry.kind === 'added') added.push(entry.row);
  const rows = props.items.map((row) => {
    const entry = pending.get(keyOf(row));
    return entry?.kind === 'updated' ? entry.row : row;
  });
  return [...added, ...rows];
});

const stateOf = (row: any): PendingKind | undefined => pending.get(keyOf(row))?.kind;
const savedRow = (key: JtRowKey) => props.items.find((row) => keyOf(row) === key);

function rowClass(row: any) {
  const state = stateOf(row);
  return state ? `jt-table__row--${state}` : undefined;
}

const { filters, sort, page, sorted, paged, total, totalPages, toggleSort, clearFilters } =
  useTableData(columns, workingRows, pageSize, {
    pagination: () => props.pagination,
    server: () => props.server,
    total: () => props.totalItems,
  });

const isFiltered = computed(() =>
  props.server
    ? props.items.length === 0 &&
      Object.values(filters).some((v) => v !== null && v !== undefined && v !== '')
    : workingRows.value.length > 0 && sorted.value.length === 0,
);

function cellText(row: any, column: JtTableColumn): string {
  return formatCellValue(row[column.key], column, row, config.locale.money);
}

const canEditRow = (row: any): boolean => props.canEdit?.(row) ?? true;
const canDeleteRow = (row: any): boolean => props.canDelete?.(row) ?? true;

// ---- Columns, selection, details, sticky ------------------------------------------------------

const {
  open: columnsOpen,
  isHidden,
  visibleColumns,
  toggleColumn,
} = useColumnToggle(columns, hiddenColumns, filters);

const expandable = computed(() => !!slots.expanded);
const controlCount = computed(() => Number(props.selectable) + Number(expandable.value));
const colspan = computed(() => controlCount.value + visibleColumns.value.length + 1);
const showFilters = computed(
  () => props.filterable && visibleColumns.value.some((c) => c.filterable !== false),
);

const {
  isSelected,
  selectableKeys,
  allSelected,
  someSelected,
  toggleSelected,
  toggleAll,
  clearSelection,
  selectedRows,
} = useRowSelection(sorted, selected, keyOf);

const selectedCountText = computed(() =>
  props.selectedText.replace('{count}', String(selected.value.length)),
);
const deletableSelected = computed(() =>
  selectedRows.value.filter((row) => canDeleteRow(row) && stateOf(row) !== 'deleted'),
);
const pendingCountText = computed(() =>
  props.pendingText.replace('{count}', String(pendingCount.value)),
);

const { isExpanded, toggleExpanded } = useRowDetails(expanded, keyOf, () => props.singleExpand);

const { controlAttrs, firstColumnClass, firstColumnStyle, scrolledX, onWrapperScroll } =
  useStickyColumns(() => props.stickyFirstColumn, controlCount);

const showToolbar = computed(
  () =>
    props.addable ||
    props.columnToggle ||
    props.exportable ||
    props.importable ||
    pendingCount.value > 0 ||
    (props.selectable && selected.value.length > 0),
);

const isSortable = (column: JtTableColumn): boolean => column.sortable !== false;

function sortDirection(key: string): JtSortDirection {
  return sort.value.key === key ? sort.value.direction : null;
}

function ariaSort(key: string) {
  const direction = sortDirection(key);
  return direction ? (direction === 'asc' ? 'ascending' : 'descending') : undefined;
}

// ---- Editing ----------------------------------------------------------------------------------

const editingKey = ref<JtRowKey | null>(null);
const isAdding = ref(false);
const draft = reactive<Record<string, any>>({});
const errors = reactive<Record<string, string>>({});
/** The values the open form started with, to tell whether anything changed. */
let baseline: Record<string, any> = {};
const rowError = ref('');
const saving = ref(false);
const savingAll = ref(false);
const deleting = ref(false);
const importing = ref(false);
const tableError = ref('');
/** Errors per row from a failed Save all. */
const rowErrors = reactive(new Map<JtRowKey, JtRowErrors>());
const body = useTemplateRef<HTMLElement>('body');

const isEditing = computed(() => editingKey.value !== null || isAdding.value);
const busy = computed(() => saving.value || savingAll.value || deleting.value || importing.value);
const isEditingRow = (row: any): boolean =>
  editingKey.value !== null && keyOf(row) === editingKey.value;
const isDirty = computed(() => isEditing.value && !deepEqual({ ...draft }, baseline));

/** An edit form with changes is open, or there are pending changes. */
const hasUnsavedChanges = computed(() => isDirty.value || pendingCount.value > 0);

function emptyRow(): Record<string, any> {
  const row: Record<string, any> = {};
  for (const column of columns.value) {
    row[column.key] = column.type === 'boolean' ? false : null;
  }
  const defaults = typeof props.defaultRow === 'function' ? props.defaultRow() : props.defaultRow;
  return { ...row, ...deepClone(defaults ?? {}) };
}

function openForm(source: Record<string, any>): void {
  Object.keys(draft).forEach((key) => delete draft[key]);
  Object.assign(draft, deepClone(source));
  baseline = deepClone(source);
  Object.keys(errors).forEach((key) => delete errors[key]);
  rowError.value = '';
}

function closeForm(): void {
  editingKey.value = null;
  isAdding.value = false;
  rowError.value = '';
}

function focusForm(): void {
  nextTick(() => {
    const field = body.value?.querySelector<HTMLElement>(
      'tr.jt-table__row--editing input:not([type="hidden"]), tr.jt-table__row--editing select',
    );
    field?.focus();
  });
}

let guarding: Promise<boolean> | null = null;

/**
 * Before an action that would close the open form: close it if nothing changed (`true` at once),
 * otherwise ask. Resolves `false` when the user wants to keep editing. Asks only once for
 * repeated actions (e.g. typing in a filter).
 */
function guardEdit(): true | Promise<boolean> {
  if (!isEditing.value) return true;
  if (!isDirty.value) {
    closeForm();
    return true;
  }
  guarding ??= confirm(props.discardText).then((ok) => {
    guarding = null;
    if (ok) closeForm();
    return ok;
  });
  return guarding;
}

/** Run `action` once the open form is closed: at once when nothing would be lost. */
function afterGuard(action: () => void): void | Promise<void> {
  const ok = guardEdit();
  if (ok === true) return action();
  return ok.then((yes) => {
    if (yes) action();
  });
}

/** `guardEdit()` for actions that are async anyway. */
const askedFirst = async (): Promise<boolean> => guardEdit();

/** Start adding a row: empty with the defaults, or a copy of `source` (Duplicate). */
function startAdd(source?: any): void | Promise<void> {
  return afterGuard(() => {
    const values = source ? deepClone(source) : emptyRow();
    if (source) delete values[props.itemKey];
    editingKey.value = null;
    isAdding.value = true;
    openForm(values);
    focusForm();
  });
}

function startEdit(row: any): void | Promise<void> {
  if (!props.editable || !canEditRow(row) || stateOf(row) === 'deleted') return;
  const key = keyOf(row);
  if (editingKey.value === key) return;
  return afterGuard(() => {
    isAdding.value = false;
    editingKey.value = key;
    openForm(row);
    // Errors from a failed Save all show on the row's fields again.
    const failed = rowErrors.get(key);
    if (failed && typeof failed === 'object') Object.assign(errors, failed);
    else if (failed) rowError.value = failed;
    focusForm();
  });
}

function cancel(): void | Promise<void> {
  return afterGuard(() => {});
}

function validateDraft(): boolean {
  let valid = true;
  for (const column of columns.value) {
    if (column.editable === false) continue;
    let message = '';
    for (const rule of column.rules ?? []) {
      const result = rule(draft[column.key]);
      if (result !== true) {
        message = result;
        valid = false;
        break;
      }
    }
    errors[column.key] = message;
  }
  return valid;
}

const isObject = (value: unknown): value is Record<string, any> =>
  typeof value === 'object' && value !== null;

function errorMessage(error: unknown): string {
  return isObject(error) && typeof error.message === 'string' && error.message
    ? error.message
    : props.errorText;
}

/** Save the open form: as a pending change, through `save`, or straight into `items`. */
async function saveRow(): Promise<boolean> {
  if (saving.value || !isEditing.value) return false;
  if (!validateDraft()) return false;
  const snapshot = deepClone({ ...draft });
  const isNew = isAdding.value;
  const key = editingKey.value;

  // A row that already has pending changes stays pending until Save all.
  if (props.batch || (key !== null && pending.has(key))) {
    stage(snapshot, isNew ? null : key);
    closeForm();
    return true;
  }

  const original = key === null ? null : (savedRow(key) ?? null);
  let result: unknown = snapshot;
  if (props.save) {
    saving.value = true;
    rowError.value = '';
    try {
      const saved = await props.save(snapshot, { isNew, original });
      if (isObject(saved)) result = saved;
    } catch (error) {
      const fieldErrors = isObject(error) && isObject(error.errors) ? error.errors : null;
      if (fieldErrors) Object.assign(errors, fieldErrors);
      rowError.value =
        fieldErrors && !(isObject(error) && error.message) ? '' : errorMessage(error);
      return false;
    } finally {
      saving.value = false;
    }
  }

  if (isNew) {
    emit('update:items', [...props.items, result]);
    emit('add', result);
  } else {
    let merged: any = result;
    const next = props.items.map((row) => {
      if (keyOf(row) !== key) return row;
      merged = { ...row, ...(result as object) };
      return merged;
    });
    emit('update:items', next);
    emit('update', merged);
  }
  rowErrors.delete(key ?? '');
  closeForm();
  return true;
}

/** Keep a row as a pending change. `key` is `null` for a new row. */
function stage(row: Record<string, any>, key: JtRowKey | null): void {
  if (key === null) {
    const newKey = row[props.itemKey] ?? `jt-new-${++sequence}`;
    rowKeys.set(toRaw(row), newKey);
    pending.set(newKey, { kind: 'added', row });
    return;
  }
  rowKeys.set(toRaw(row), key);
  rowErrors.delete(key);
  const entry = pending.get(key);
  if (entry?.kind === 'added') {
    entry.row = row;
    return;
  }
  const saved = savedRow(key);
  const next = { ...saved, ...row };
  rowKeys.set(toRaw(next), key);
  // Edited back to how it was saved: nothing pending any more.
  if (saved && deepEqual(next, saved)) pending.delete(key);
  else pending.set(key, { kind: 'updated', row: next });
}

function onEditKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.isComposing) return;
  const target = event.target as HTMLElement;
  if (event.key === 'Enter') {
    if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
    if (target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON') return;
    event.preventDefault();
    void saveRow();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    void cancel();
  }
}

function onRowDblclick(event: MouseEvent, row: any): void {
  if (!isPlainRowClick(event)) return;
  // A double-click selects a word; editing is what was meant.
  window.getSelection?.()?.removeAllRanges();
  void startEdit(row);
}

function onRowClick(event: MouseEvent, row: any): void {
  if (!expandable.value || !isPlainRowClick(event)) return;
  toggleExpanded(row);
}

function editSlotProps(column: JtTableColumn, isNew: boolean): EditSlotProps {
  return {
    row: draft,
    value: draft[column.key],
    update: (value: any) => {
      draft[column.key] = value;
    },
    error: errors[column.key] ?? '',
    column,
    isNew,
  };
}

function rowMessage(row: any): string {
  if (isEditingRow(row) && rowError.value) return rowError.value;
  const failed = rowErrors.get(keyOf(row));
  if (!failed) return '';
  if (typeof failed === 'string') return failed;
  return Object.entries(failed)
    .map(([key, message]) => {
      const label = columns.value.find((c) => c.key === key)?.label ?? key;
      return `${label}: ${message}`;
    })
    .join('; ');
}

// ---- Guarded navigation -----------------------------------------------------------------------

function onPage(value: number): void | Promise<void> {
  return afterGuard(() => {
    page.value = value;
  });
}

function onSort(key: string): void | Promise<void> {
  return afterGuard(() => toggleSort(key));
}

function onFilter(key: string, value: unknown): void | Promise<void> {
  return afterGuard(() => {
    filters[key] = value;
  });
}

useServerOptions(
  { page, pageSize, sort, filters },
  () => props.server,
  () => props.filterDebounce,
  (options) => emit('update:options', options),
);

// Closing or reloading the page with unsaved work asks the browser's own question.
function onBeforeUnload(event: BeforeUnloadEvent): void {
  if (!hasUnsavedChanges.value) return;
  event.preventDefault();
  event.returnValue = '';
}
onMounted(() => window.addEventListener('beforeunload', onBeforeUnload));
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload));

// ---- Delete, revert, discard ------------------------------------------------------------------

async function removeRow(row: any): Promise<void> {
  if (!canDeleteRow(row)) return;
  if (!(await askedFirst())) return;
  if (props.deleteMode === 'confirm' && !(await confirm.danger(props.deleteText))) return;
  await deleteRows([row]);
}

async function deleteSelected(): Promise<void> {
  const rows = deletableSelected.value;
  if (!rows.length || !(await askedFirst())) return;
  const message = props.deleteSelectedText.replace('{count}', String(rows.length));
  if (props.deleteMode === 'confirm' && !(await confirm.danger(message))) return;
  await deleteRows(rows);
}

async function deleteRows(rows: any[]): Promise<void> {
  const keys = new Set(rows.map(keyOf));
  // New rows were never saved: dropping them is enough.
  const saved: any[] = [];
  for (const row of rows) {
    const key = keyOf(row);
    rowErrors.delete(key);
    if (pending.get(key)?.kind === 'added') pending.delete(key);
    else saved.push(savedRow(key) ?? row);
  }
  selected.value = selected.value.filter((k) => !keys.has(k));
  if (!saved.length) return;

  if (props.batch) {
    for (const row of saved) pending.set(keyOf(row), { kind: 'deleted', row });
    return;
  }
  for (const row of saved) pending.delete(keyOf(row));

  if (props.deleteMode === 'undo') {
    await deleteWithUndo(saved);
    return;
  }

  if (props.remove) {
    deleting.value = true;
    tableError.value = '';
    try {
      await props.remove(saved);
    } catch (error) {
      tableError.value = errorMessage(error);
      return;
    } finally {
      deleting.value = false;
    }
  }
  commitDelete(saved);
}

function commitDelete(rows: any[]): void {
  const keys = new Set(rows.map(keyOf));
  emit(
    'update:items',
    props.items.filter((row) => !keys.has(keyOf(row))),
  );
  for (const row of rows) emit('delete', row);
}

/** Take the rows out at once and offer Undo; `remove` runs once the toast closes without it. */
async function deleteWithUndo(rows: any[]): Promise<void> {
  const before = props.items;
  const positions = new Map(rows.map((row) => [keyOf(row), before.indexOf(row)]));
  commitDelete(rows);
  const toast = notify(props.deletedText.replace('{count}', String(rows.length)), {
    action: props.undoLabel,
  });
  const { reason } = await toast;
  const restore = () => {
    const next = [...props.items];
    for (const row of [...rows].sort(
      (a, b) => (positions.get(keyOf(a)) ?? 0) - (positions.get(keyOf(b)) ?? 0),
    )) {
      next.splice(Math.min(positions.get(keyOf(row)) ?? next.length, next.length), 0, row);
    }
    emit('update:items', next);
  };
  if (reason === 'action') {
    restore();
    return;
  }
  if (!props.remove) return;
  try {
    await props.remove(rows);
  } catch (error) {
    restore();
    tableError.value = errorMessage(error);
  }
}

/** Put a row back to how it was saved (a new row is dropped), after asking. */
async function revert(row: any): Promise<void> {
  const key = keyOf(row);
  if (!pending.has(key) || !(await confirm(props.revertText))) return;
  if (editingKey.value === key) closeForm();
  pending.delete(key);
  rowErrors.delete(key);
}

/** Throw away every pending change and the open form, after asking. */
async function discardAll(): Promise<boolean> {
  if (!hasUnsavedChanges.value) return true;
  if (!(await confirm(pendingCount.value ? props.discardAllText : props.discardText))) return false;
  closeForm();
  pending.clear();
  rowErrors.clear();
  return true;
}

// ---- Save all ---------------------------------------------------------------------------------

/** Send every pending change (and the open form, if it is valid) through `save-all`. */
async function saveAllRows(): Promise<boolean> {
  if (busy.value) return false;
  if (isEditing.value) {
    if (!isDirty.value) closeForm();
    else {
      // Stage the open form with the rest; an invalid one keeps everything in place.
      if (!validateDraft()) return false;
      stage(deepClone({ ...draft }), isAdding.value ? null : editingKey.value);
      closeForm();
    }
  }
  if (!pending.size) return true;

  const entries = [...pending.entries()];
  const changes: JtSmartTableChanges = { added: [], updated: [], deleted: [] };
  const keysByKind: Record<PendingKind, JtRowKey[]> = { added: [], updated: [], deleted: [] };
  for (const [key, entry] of entries) {
    changes[entry.kind].push(toRaw(entry.row));
    keysByKind[entry.kind].push(key);
  }

  savingAll.value = true;
  tableError.value = '';
  rowErrors.clear();
  let result: unknown;
  try {
    if (props.saveAll) result = await props.saveAll(changes);
  } catch (error) {
    const batchError = (isObject(error) ? error : {}) as JtSmartTableBatchError;
    let any = false;
    for (const kind of ['added', 'updated', 'deleted'] as const) {
      batchError.errors?.[kind]?.forEach((failed, index) => {
        const key = keysByKind[kind][index];
        if (failed && key !== undefined) {
          rowErrors.set(key, failed);
          any = true;
        }
      });
    }
    if (batchError.message || !any) tableError.value = errorMessage(error);
    return false;
  } finally {
    savingAll.value = false;
  }

  const fromServer = (isObject(result) ? result : {}) as Partial<JtSmartTableChanges>;
  const pick = (kind: 'added' | 'updated', index: number, row: any) =>
    isObject(fromServer[kind]?.[index]) ? fromServer[kind]![index] : row;

  const deletedKeys = new Set(keysByKind.deleted);
  const updatedByKey = new Map(
    keysByKind.updated.map((key, i) => [key, pick('updated', i, changes.updated[i])]),
  );
  const added = changes.added.map((row, i) => pick('added', i, row));
  const next = props.items
    .filter((row) => !deletedKeys.has(keyOf(row)))
    .map((row) => {
      const updated = updatedByKey.get(keyOf(row));
      return updated ? { ...row, ...updated } : row;
    });
  pending.clear();
  emit('update:items', [...next, ...added]);
  added.forEach((row) => emit('add', row));
  updatedByKey.forEach((row) => emit('update', row));
  changes.deleted.forEach((row) => emit('delete', row));
  return true;
}

// ---- CSV --------------------------------------------------------------------------------------

const fileInput = useTemplateRef<HTMLInputElement>('fileInput');
const importIssues = ref<JtImportIssue[]>([]);
const importIssuesHeading = computed(() =>
  props.importIssuesText.replace('{count}', String(importIssues.value.length)),
);
const lineText = (line: number): string => props.lineLabel.replace('{line}', String(line));

async function onFilePicked(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) await importCsv(file);
}

/** The rows of a CSV, with only the columns in its header, and the lines that couldn't be read. */
interface ReadCsv {
  rows: Record<string, any>[];
  lines: number[];
  issues: JtImportIssue[];
}

/**
 * Read CSV text: the header row is matched to the columns by label or key (and to `item-key`),
 * and each value is read by its column type. A line with a value of the wrong type is an issue.
 */
function readCsv(text: string): ReadCsv {
  const read: ReadCsv = { rows: [], lines: [], issues: [] };
  const [header = [], ...lines] = parseCsv(text);
  const normalize = (value: string) => value.trim().toLowerCase();
  const mapping = header.map((name) => {
    const wanted = normalize(name);
    return (
      columns.value.find((c) => normalize(c.label) === wanted || normalize(c.key) === wanted) ??
      (wanted === normalize(props.itemKey) ? props.itemKey : null)
    );
  });

  lines.forEach((fields, index) => {
    const line = index + 2;
    const row: Record<string, any> = {};
    const problems: string[] = [];
    mapping.forEach((column, i) => {
      if (column === null) return;
      const raw = fields[i] ?? '';
      if (typeof column === 'string') {
        if (raw.trim()) row[column] = /^\d+$/.test(raw.trim()) ? Number(raw) : raw.trim();
        return;
      }
      const parsed = parseCellValue(raw, column, config.locale.money);
      if (parsed.ok) row[column.key] = parsed.value;
      else
        problems.push(
          props.importInvalidText.replace('{column}', column.label).replace('{value}', raw),
        );
    });
    if (problems.length) read.issues.push({ line, message: problems.join('; ') });
    else {
      read.rows.push(row);
      read.lines.push(line);
    }
  });
  return read;
}

/** The first rule a row breaks in each column, as messages. */
function ruleProblems(row: Record<string, any>): string[] {
  const problems: string[] = [];
  for (const column of columns.value) {
    if (column.editable === false) continue;
    for (const rule of column.rules ?? []) {
      const check = rule(row[column.key]);
      if (check !== true) {
        problems.push(`${column.label}: ${check}`);
        break;
      }
    }
  }
  return problems;
}

/**
 * The built-in import: match rows to the table's rows by `item-key` (see `JtImportMode`), check
 * them against the column rules and keep the valid ones as pending changes. An update merges the
 * imported values into the row, so columns the imported row doesn't have keep their values.
 */
async function applyImport(
  rows: Partial<Record<string, any>>[],
  options: JtImportOptions,
  lines: number[] | undefined,
  readIssues: JtImportIssue[],
): Promise<JtImportResult> {
  const mode = options.mode ?? props.importMode;
  const result: JtImportResult = {
    added: 0,
    updated: 0,
    issues: [...readIssues],
    cancelled: false,
  };
  const existing = new Set(props.items.map(keyOf));
  const taken = new Set<unknown>(existing);
  const current = (key: JtRowKey) => pending.get(key)?.row ?? savedRow(key);

  const planned: { row: Record<string, any>; key: JtRowKey | null }[] = [];
  rows.forEach((input, index) => {
    const line = lines?.[index] ?? index + 1;
    const values: Record<string, any> = { ...input };
    const key = values[props.itemKey];
    const matches = key != null && key !== '' && existing.has(key);

    if (mode === 'update' && !matches) {
      const message = props.importUnknownText.replace('{value}', String(key ?? ''));
      result.issues.push({ line, message });
      return;
    }
    let row: Record<string, any>;
    if (matches && mode !== 'add') {
      row = { ...current(key), ...values };
    } else {
      if (key != null && taken.has(key)) delete values[props.itemKey];
      row = { ...emptyRow(), ...values };
    }
    const problems = ruleProblems(row);
    if (problems.length) {
      result.issues.push({ line, message: problems.join('; ') });
      return;
    }
    if (row[props.itemKey] != null) taken.add(row[props.itemKey]);
    planned.push({ row, key: matches && mode !== 'add' ? key : null });
  });
  result.issues.sort((x, y) => x.line - y.line);

  const updating = planned.filter((p) => p.key !== null).length;
  if (updating && options.confirm !== false) {
    const message = props.importReplaceText.replace('{count}', String(updating));
    if (!(await confirm(message))) return { ...result, cancelled: true };
  }

  for (const { row, key } of planned) {
    stage(row, key);
    if (key === null) result.added++;
    else result.updated++;
  }
  importIssues.value = result.issues;
  emit('import', result);
  return result;
}

/**
 * Import rows from CSV text or a file. Lines with values of the wrong type are listed above the
 * table. With `import-handler`, the rows go to the handler; otherwise the built-in import keeps
 * the valid ones as pending changes (see `importRows()`).
 */
async function importCsv(source: string | Blob): Promise<JtImportResult> {
  let result: JtImportResult = { added: 0, updated: 0, issues: [], cancelled: false };
  if (!(await askedFirst())) return { ...result, cancelled: true };

  const text = typeof source === 'string' ? source : await source.text();
  const read = readCsv(text);
  const handler = props.importHandler;
  if (!handler) return applyImport(read.rows, {}, read.lines, read.issues);

  result.issues = read.issues;
  let applied = false;
  importing.value = true;
  tableError.value = '';
  try {
    await handler(read.rows, {
      source,
      issues: read.issues,
      lines: read.lines,
      mode: props.importMode,
      apply: async (rows = read.rows, options = {}) => {
        applied = true;
        const lines = rows === read.rows ? read.lines : undefined;
        result = await applyImport(rows, options, lines, read.issues);
        return result;
      },
    });
  } catch (error) {
    tableError.value = errorMessage(error);
  } finally {
    importing.value = false;
  }
  if (!applied) {
    importIssues.value = read.issues;
    emit('import', result);
  }
  return result;
}

/**
 * Import rows you read yourself (from an Excel file or an API, say) with the built-in import:
 * they are matched by `item-key` (`options.mode`, or `import-mode`), checked against the column
 * rules and kept as pending changes. Rows that break a rule are listed above the table.
 */
async function importRows(
  rows: Partial<Record<string, any>>[],
  options: JtImportOptions = {},
): Promise<JtImportResult> {
  if (!(await askedFirst())) return { added: 0, updated: 0, issues: [], cancelled: true };
  return applyImport(rows, options, undefined, []);
}

/**
 * Build a CSV of the visible columns with their displayed values and download it. `rows: 'all'`
 * (the default) takes every filtered row in sort order, with unsaved changes, without rows
 * marked for deletion; `'selected'` only the selected ones. Returns the CSV text.
 */
function exportCsv(options: JtTableExportOptions = {}): string {
  const source = options.rows === 'selected' ? selectedRows.value : sorted.value;
  const rows = source.filter((row) => stateOf(row) !== 'deleted');
  const csv = toCsv(visibleColumns.value, rows, { money: config.locale.money });
  if (options.download !== false) downloadCsv(csv, options.filename ?? props.exportFilename);
  return csv;
}

// ---- Footer -----------------------------------------------------------------------------------

const rangeText = computed(() =>
  rangeLabel(
    Math.min(page.value, totalPages.value),
    pageSize.value,
    paged.value.length,
    total.value,
  ),
);

// A pending row whose saved row is gone (deleted elsewhere, or another server page) is dropped
// only when it was an edit or delete of a row that no longer exists in client mode.
watch(
  () => props.items,
  () => {
    if (props.server) return;
    for (const [key, entry] of [...pending.entries()]) {
      if (entry.kind !== 'added' && !savedRow(key)) pending.delete(key);
    }
  },
);

defineExpose({
  /** `true` while an edit form has changes or there are pending changes. */
  hasUnsavedChanges,
  /** Ask before throwing away unsaved work; resolves `true` when there is none left. */
  confirmDiscard: discardAll,
  saveAll: saveAllRows,
  importCsv,
  importRows,
  exportCsv,
  clearSelection,
  clearFilters,
});
</script>
