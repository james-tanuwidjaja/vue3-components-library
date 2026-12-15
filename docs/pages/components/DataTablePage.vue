<template>
  <DocPage
    eyebrow="Components"
    title="Data Table"
    lead="Pass columns and items. Filtering adapts to each column type, with sorting and pagination. Rows can open a details area, be selected for bulk actions, or come page by page from your API."
  >
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="Per-column filters (string, number, date, select, boolean), sortable headers, pagination."
    />
    <DocExample
      :component="CustomCells"
      :source="CustomCellsSrc"
      title="Custom cells & actions"
      description="A slot named after a column key customizes its cell; the actions slot adds a trailing column."
    />
    <DocExample
      :component="RowActions"
      :source="RowActionsSrc"
      title="Row actions menu"
      since="0.12.0"
      description="A JtActionMenu in the actions slot keeps rows compact when there are more than one or two actions."
    />
    <DocExample
      :component="EmptyInTable"
      :source="EmptyInTableSrc"
      title="Empty and no-results states"
      since="0.12.0"
      description="The #empty slot replaces noDataText; here with JtEmptyState."
    />
    <DocExample
      :component="DateRangeFilter"
      :source="DateRangeFilterSrc"
      title="Date range filter"
      since="0.13.0"
      description="filter: 'range' on a date column filters by a first and last day. Other date columns filter by one exact day."
    />
    <DocExample
      :component="RowDetails"
      :source="RowDetailsSrc"
      title="Row details"
      since="0.15.0"
      description="Give the #expanded slot and a click on a row (or its chevron) opens a details area under it, so the table can stay short. Clicks on buttons, links and fields in the row keep their own meaning. v-model:expanded holds the open rows' keys; single-expand keeps one open at a time."
    />
    <DocExample
      :component="SelectionBulk"
      :source="SelectionBulkSrc"
      title="Selection and bulk actions"
      since="0.15.0"
      description="selectable adds a checkbox column; v-model:selected holds the checked rows' keys. The header checkbox selects every filtered row, on all pages. While rows are selected, the #bulk-actions slot shows above the table with the selected rows and clear()."
    />
    <DocExample
      :component="ServerMode"
      :source="ServerModeSrc"
      title="Server-side paging, sorting and filtering"
      since="0.15.0"
      description="With server, items is one page your API already filtered and sorted. The table emits update:options with { page, pageSize, sort, filters } on mount and on every change (filters wait for a pause in typing), and total-items sets the page count."
    />
    <DocExample
      :component="ColumnsExport"
      :source="ColumnsExportSrc"
      title="Columns, export and sticky header"
      since="0.15.0"
      description="column-toggle adds a Columns menu (bound with v-model:hidden-columns, so you can save the choice) and exportable an Export CSV button for the visible columns of the filtered rows. sticky-header with max-height keeps the header in view; sticky-first-column keeps the first column in view while scrolling sideways."
    />
    <DocExample
      :component="MoneyColumns"
      :source="MoneyColumnsSrc"
      title="Money columns"
      since="0.15.0"
      description="type: 'money' formats amounts with the createJt() locale settings (symbol, separators, decimals), and a column's money option overrides them. Money cells are right-aligned, and the filter takes a minimum and a maximum amount."
    />
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events" :rows="apiEvents" />
    <DocApiTable title="Slots" :rows="apiSlots" />
    <DocApiTable title="Ref" :rows="apiExpose" />
    <DocApiTable title="Column (JtTableColumn)" :rows="apiColumn" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/data-table/Basic.vue';
import BasicSrc from '../../examples/data-table/Basic.vue?raw';
import CustomCells from '../../examples/data-table/CustomCells.vue';
import CustomCellsSrc from '../../examples/data-table/CustomCells.vue?raw';
import DateRangeFilter from '../../examples/data-table/DateRangeFilter.vue';
import DateRangeFilterSrc from '../../examples/data-table/DateRangeFilter.vue?raw';
import RowActions from '../../examples/action-menu/RowActions.vue';
import RowActionsSrc from '../../examples/action-menu/RowActions.vue?raw';
import EmptyInTable from '../../examples/empty-state/InTable.vue';
import EmptyInTableSrc from '../../examples/empty-state/InTable.vue?raw';
import RowDetails from '../../examples/data-table/RowDetails.vue';
import RowDetailsSrc from '../../examples/data-table/RowDetails.vue?raw';
import SelectionBulk from '../../examples/data-table/SelectionBulk.vue';
import SelectionBulkSrc from '../../examples/data-table/SelectionBulk.vue?raw';
import ServerMode from '../../examples/data-table/ServerMode.vue';
import ServerModeSrc from '../../examples/data-table/ServerMode.vue?raw';
import ColumnsExport from '../../examples/data-table/ColumnsExport.vue';
import ColumnsExportSrc from '../../examples/data-table/ColumnsExport.vue?raw';
import MoneyColumns from '../../examples/data-table/MoneyColumns.vue';
import MoneyColumnsSrc from '../../examples/data-table/MoneyColumns.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'columns', type: 'JtTableColumn[]', description: 'Column definitions.' },
  { name: 'items', type: 'any[]', default: '[]', description: 'Row data.' },
  { name: 'itemKey', type: 'string', default: "'id'", description: 'Stable row key property.' },
  {
    name: 'filterable',
    type: 'boolean',
    default: 'true',
    description: 'Show the per-column filter row.',
  },
  {
    name: 'pagination',
    type: 'boolean',
    default: 'true',
    description: 'Enable pagination; false shows every row.',
  },
  { name: 'pageSize', type: 'number', default: '10', description: 'Rows per page.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show skeleton rows.' },
  {
    name: 'noDataText',
    type: 'string',
    default: "'No data'",
    description: 'Text when there are no rows; the #empty slot replaces it.',
  },
  {
    name: 'actionsLabel',
    type: 'string',
    default: "'Actions'",
    description: 'Header of the actions column.',
  },
  {
    name: 'v-model:expanded',
    type: 'JtRowKey[]',
    default: '[]',
    since: '0.15.0',
    description: 'Keys of the rows whose details are open (needs the #expanded slot).',
  },
  {
    name: 'singleExpand',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description: 'Only one row open at a time.',
  },
  {
    name: 'selectable',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description: 'Add a checkbox column for selecting rows.',
  },
  {
    name: 'v-model:selected',
    type: 'JtRowKey[]',
    default: '[]',
    since: '0.15.0',
    description: 'Keys (itemKey values) of the selected rows.',
  },
  {
    name: 'server',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description:
      'items is one page from your API: the table emits update:options instead of filtering, sorting and paging itself.',
  },
  {
    name: 'totalItems',
    type: 'number',
    since: '0.15.0',
    description: 'Server mode: the row count on the server, for the page count and range text.',
  },
  {
    name: 'filterDebounce',
    type: 'number',
    default: '300',
    since: '0.15.0',
    description: 'Server mode: ms to wait after the last filter change before emitting.',
  },
  {
    name: 'columnToggle',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description: 'Show a Columns menu above the table to show and hide columns.',
  },
  {
    name: 'v-model:hiddenColumns',
    type: 'string[]',
    default: '[]',
    since: '0.15.0',
    description: "Keys of hidden columns. A hidden column's filter is cleared.",
  },
  {
    name: 'exportable',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description: 'Show an Export CSV button above the table.',
  },
  {
    name: 'exportFilename',
    type: 'string',
    default: "'export.csv'",
    since: '0.15.0',
    description: 'File name of the CSV export.',
  },
  {
    name: 'stickyHeader',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description: 'Keep the header (and filter row) in view while the table scrolls; set maxHeight.',
  },
  {
    name: 'maxHeight',
    type: 'string',
    since: '0.15.0',
    description: "CSS height at which the table scrolls, e.g. '400px'.",
  },
  {
    name: 'stickyFirstColumn',
    type: 'boolean',
    default: 'false',
    since: '0.15.0',
    description:
      'Keep the first column (and the checkbox and chevron columns) in view while scrolling sideways.',
  },
  {
    name: 'columnsLabel \u00b7 exportLabel \u00b7 clearSelectionLabel',
    type: 'string',
    default: "'Columns' \u00b7 'Export CSV' \u00b7 'Clear'",
    since: '0.15.0',
    description: 'Button texts.',
  },
  {
    name: 'selectedText',
    type: 'string',
    default: "'{count} selected'",
    since: '0.15.0',
    description: 'Text of the bulk-actions bar; {count} is the number of selected rows.',
  },
  {
    name: 'selectAllLabel \u00b7 selectRowLabel \u00b7 expandLabel',
    type: 'string',
    default: "'Select all rows' \u00b7 'Select row' \u00b7 'Show details'",
    since: '0.15.0',
    description: 'Screen reader labels of the checkboxes and the chevron.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'update:options',
    type: '(options: JtTableOptions) => void',
    since: '0.15.0',
    description:
      'Server mode: { page, pageSize, sort, filters } on mount and whenever one changes. Load items for them.',
  },
];

const apiExpose: ApiRow[] = [
  {
    name: 'exportCsv(options?)',
    type: "({ rows?: 'all' | 'selected', filename?, download? }) => string",
    since: '0.15.0',
    description:
      'Download a CSV of the visible columns with their displayed values: every filtered row in sort order (in server mode, the loaded page), or only the selected ones. Returns the CSV text; download: false only returns it. toCsv(columns, rows) builds the same text.',
  },
  {
    name: 'clearSelection()',
    type: '() => void',
    since: '0.15.0',
    description: 'Unselect every row.',
  },
  {
    name: 'clearFilters()',
    type: '() => void',
    since: '0.15.0',
    description: 'Clear every column filter.',
  },
];

const apiSlots: ApiRow[] = [
  {
    name: '#<column key> \u00b7 #cell:<column key>',
    type: 'slot { row, value, column, index }',
    description: 'Custom cell content.',
  },
  {
    name: '#actions',
    type: 'slot { row, index }',
    description: 'Adds a trailing actions column, e.g. a JtActionMenu.',
  },
  {
    name: '#empty',
    type: 'slot { filtered, clearFilters }',
    since: '0.12.0',
    description:
      'Replaces noDataText. filtered is true when rows exist but the filters hide them all; clearFilters() clears the filters.',
  },
  {
    name: '#expanded',
    type: 'slot { row, index, collapse }',
    since: '0.15.0',
    description: 'The details area under a row. Giving it makes rows expandable.',
  },
  {
    name: '#bulk-actions',
    type: 'slot { selected, rows, clear }',
    since: '0.15.0',
    description:
      'Shown above the table while rows are selected: the selected keys, the selected rows in items, and clear().',
  },
];

const apiColumn: ApiRow[] = [
  { name: 'key', type: 'string', description: 'Property key on the row.' },
  { name: 'label', type: 'string', description: 'Header text.' },
  {
    name: 'type',
    type: "'string' | 'number' | 'date' | 'boolean' | 'select' | 'money'",
    default: "'string'",
    description: "Drives the filter input and formatting. 'money' since 0.15.0.",
  },
  {
    name: 'money',
    type: '{ symbol?, thousands?, decimal?, precision? }',
    since: '0.15.0',
    description:
      "Formatting of a type 'money' column; unset keys fall back to createJt({ locale: { money } }).",
  },
  { name: 'sortable', type: 'boolean', default: 'true', description: 'Allow sorting this column.' },
  {
    name: 'filterable',
    type: 'boolean',
    default: 'true',
    description: 'Allow filtering this column.',
  },
  {
    name: 'filter',
    type: "'range'",
    since: '0.13.0',
    description: "Filter a type 'date' column by a start and end date instead of one day.",
  },
  { name: 'items', type: 'unknown[]', description: "Options for type 'select'." },
  { name: 'format', type: '(value, row) => string', description: 'Custom display formatter.' },
];
</script>
