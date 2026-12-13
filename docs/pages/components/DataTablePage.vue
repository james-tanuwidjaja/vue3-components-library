<template>
  <DocPage
    eyebrow="Components"
    title="Data Table"
    lead="Pass columns and items. Filtering adapts to each column type, with sorting and pagination."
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
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Slots" :rows="apiSlots" />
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
  { name: 'pagination', type: 'boolean', default: 'true', description: 'Enable pagination.' },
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
];

const apiSlots: ApiRow[] = [
  {
    name: '#<column key> · #cell:<column key>',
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
];

const apiColumn: ApiRow[] = [
  { name: 'key', type: 'string', description: 'Property key on the row.' },
  { name: 'label', type: 'string', description: 'Header text.' },
  {
    name: 'type',
    type: "'string' | 'number' | 'date' | 'boolean' | 'select'",
    default: "'string'",
    description: 'Drives the filter input and formatting.',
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
