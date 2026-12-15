<template>
  <DocPage
    eyebrow="Data"
    title="Smart Table"
    lead="Everything JtDataTable does, plus inline add / edit / delete with per-column validation, saving through your API, batch editing and CSV import."
  >
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Editable table"
      description="Use v-model:items, and/or listen to add / update / delete. Column rules validate each edit. Double-click a row to edit it; Enter saves, Esc cancels and Tab moves between fields."
    />
    <DocExample
      :component="ApiSave"
      :source="ApiSaveSrc"
      title="Saving through your API"
      since="0.15.0"
      description="save(row, { isNew, original }) and remove(rows) return promises. The Save button shows a spinner while save runs; if it rejects, the row stays in edit mode, errors by column key show on the cells and a message shows under the row. A resolved row (e.g. with its new id) replaces the edited values. Delete asks first."
    />
    <DocExample
      :component="RowRules"
      :source="RowRulesSrc"
      title="Defaults, locked rows, Duplicate and custom edit fields"
      since="0.15.0"
      description="default-row fills new rows (a function runs on each Add, here for today's date). can-edit and can-delete lock rows such as archived ones. duplicable adds a Duplicate button that copies a row into the Add form. An #edit:<column key> slot edits a column with any input: it gets the value, update(value) and the error."
    />
    <DocExample
      :component="UndoDelete"
      :source="UndoDeleteSrc"
      title="Delete with Undo"
      since="0.15.0"
      description="delete-mode='undo' deletes at once and shows Undo in a toast (needs JtToastProvider). With remove, your API is called only once the toast closes without Undo."
    />
    <DocExample
      :component="BatchImport"
      :source="BatchImportSrc"
      title="Batch editing, selection, CSV import and export"
      since="0.15.0"
      description="With batch, saving a row keeps it as a pending change (marked green, amber or struck through) until Save all, which sends everything to save-all in one call, or Discard. Revert puts one row back. selectable adds checkboxes and Delete selected. importable reads a CSV: lines are checked against the column types and rules, valid ones join as pending changes and the others are listed."
    />
    <DocExample
      :component="ImportModes"
      :source="ImportModesSrc"
      title="Import modes and your own import"
      since="0.15.0"
      description="Imports match rows by item-key. import-mode='upsert' (the default) updates rows with a known id and adds the others, 'add' adds every row, and 'update' only updates rows with a known id. An update changes only the columns in the file. import-handler takes over: it gets the rows read from the CSV, and context.apply() runs the built-in import when you want it. importRows(rows) imports rows you read yourself, such as from an Excel file."
    />
    <DocExample
      :component="UnsavedDrawer"
      :source="UnsavedDrawerSrc"
      title="Unsaved-changes guard"
      since="0.15.0"
      description="Cancel, Esc, paging, sorting, filtering, starting another edit, Revert, Discard and an import over an open edit ask before input is lost, and closing the browser tab asks too. The table's confirmDiscard() and hasUnsavedChanges let you ask the same before closing a drawer or leaving a route."
    />
    <DocExample
      :component="TableFeatures"
      :source="TableFeaturesSrc"
      title="Row details, Columns menu and sticky header"
      since="0.15.0"
      description="The same options as JtDataTable: the #expanded slot, column-toggle with v-model:hidden-columns, sticky-header with max-height, sticky-first-column, and server mode with server, total-items and update:options."
    />
    <p>
      Columns take the same options as in
      <RouterLink to="/components/data-table">Data Table</RouterLink>
      , such as
      <code>filter: 'range'</code>
      to filter a date column by a period, or
      <code>type: 'money'</code>
      , which is edited with a JtMoneyField. Confirmations use
      <RouterLink to="/components/confirm">confirm()</RouterLink>
      , so the app needs a
      <code>&lt;JtDialogProvider /&gt;</code>
      .
    </p>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Texts" :rows="apiTexts" />
    <DocApiTable title="Events" :rows="apiEvents" />
    <DocApiTable title="Slots" :rows="apiSlots" />
    <DocApiTable title="Ref" :rows="apiExpose" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/smart-table/Basic.vue';
import BasicSrc from '../../examples/smart-table/Basic.vue?raw';
import ApiSave from '../../examples/smart-table/ApiSave.vue';
import ApiSaveSrc from '../../examples/smart-table/ApiSave.vue?raw';
import RowRules from '../../examples/smart-table/RowRules.vue';
import RowRulesSrc from '../../examples/smart-table/RowRules.vue?raw';
import UndoDelete from '../../examples/smart-table/UndoDelete.vue';
import UndoDeleteSrc from '../../examples/smart-table/UndoDelete.vue?raw';
import BatchImport from '../../examples/smart-table/BatchImport.vue';
import BatchImportSrc from '../../examples/smart-table/BatchImport.vue?raw';
import ImportModes from '../../examples/smart-table/ImportModes.vue';
import ImportModesSrc from '../../examples/smart-table/ImportModes.vue?raw';
import UnsavedDrawer from '../../examples/smart-table/UnsavedDrawer.vue';
import UnsavedDrawerSrc from '../../examples/smart-table/UnsavedDrawer.vue?raw';
import TableFeatures from '../../examples/smart-table/TableFeatures.vue';
import TableFeaturesSrc from '../../examples/smart-table/TableFeatures.vue?raw';

const NEW = '0.15.0';

const apiProps: ApiRow[] = [
  { name: 'items', type: 'any[]', default: '[]', description: 'Row data (v-model:items).' },
  { name: 'columns', type: 'JtTableColumn[]', description: 'Columns; add `rules` and `editable`.' },
  { name: 'itemKey', type: 'string', default: "'id'", description: 'Stable row key property.' },
  { name: 'addable', type: 'boolean', default: 'true', description: 'Show the Add button.' },
  { name: 'editable', type: 'boolean', default: 'true', description: 'Allow editing rows.' },
  { name: 'deletable', type: 'boolean', default: 'true', description: 'Allow deleting rows.' },
  { name: 'pageSize', type: 'number', default: '10', description: 'Rows per page.' },
  {
    name: 'save',
    type: '(row, { isNew, original }) => Promise',
    since: NEW,
    description:
      'Save a row through your API. Reject with { errors: { key: message } } for cell errors or { message } / an Error for the row; resolve with the saved row to replace the values.',
  },
  {
    name: 'remove',
    type: '(rows) => Promise',
    since: NEW,
    description: 'Delete one or several rows through your API; if it rejects, they stay.',
  },
  {
    name: 'batch',
    type: 'boolean',
    default: 'false',
    since: NEW,
    description: 'Saving a row keeps it as a pending change until Save all or Discard.',
  },
  {
    name: 'saveAll',
    type: '(changes: { added, updated, deleted }) => Promise',
    since: NEW,
    description:
      'Save every pending change in one call. Reject with { errors: { added: [], updated: [], deleted: [] } } (same positions as the changes) for errors per row; resolve with { added, updated } rows from the server.',
  },
  {
    name: 'deleteMode',
    type: "'confirm' | 'undo'",
    default: "'confirm'",
    since: NEW,
    description: "'confirm' asks before deleting; 'undo' deletes at once with Undo in a toast.",
  },
  {
    name: 'defaultRow',
    type: 'object | () => object',
    since: NEW,
    description: 'Values a new row starts with.',
  },
  {
    name: 'canEdit',
    type: '(row) => boolean',
    since: NEW,
    description: 'Return false to lock a row against editing.',
  },
  {
    name: 'canDelete',
    type: '(row) => boolean',
    since: NEW,
    description: 'Return false to lock a row against deleting.',
  },
  {
    name: 'duplicable',
    type: 'boolean',
    default: 'false',
    since: NEW,
    description: 'Add a Duplicate button that copies a row into the Add form.',
  },
  {
    name: 'selectable',
    type: 'boolean',
    default: 'false',
    since: NEW,
    description: 'Checkbox column (v-model:selected) with Delete selected.',
  },
  {
    name: 'importable',
    type: 'boolean',
    default: 'false',
    since: NEW,
    description: 'Show an Import CSV button.',
  },
  {
    name: 'importMode',
    type: "'upsert' | 'add' | 'update'",
    default: "'upsert'",
    since: NEW,
    description:
      'How an import matches rows by item-key: update known ids and add the others, add every row, or only update known ids. Updates change only the columns in the file.',
  },
  {
    name: 'importHandler',
    type: '(rows, context) => void | Promise<void>',
    since: NEW,
    description:
      'Take over imports: gets the rows read from the CSV (typed, not yet checked against the rules) and a context with issues, lines, mode, source and apply(rows?, { mode?, confirm? }), which runs the built-in import.',
  },
  {
    name: 'exportable',
    type: 'boolean',
    default: 'false',
    since: NEW,
    description: 'Show an Export CSV button.',
  },
  {
    name: 'exportFilename',
    type: 'string',
    default: "'export.csv'",
    since: NEW,
    description: 'File name for Export CSV.',
  },
  {
    name: 'v-model:expanded / singleExpand',
    type: 'JtRowKey[] / boolean',
    since: NEW,
    description: 'Open row details (needs the #expanded slot), as in JtDataTable.',
  },
  {
    name: 'columnToggle / v-model:hidden-columns',
    type: 'boolean / string[]',
    since: NEW,
    description: 'Columns menu, as in JtDataTable.',
  },
  {
    name: 'stickyHeader / stickyFirstColumn / maxHeight',
    type: 'boolean / boolean / string',
    since: NEW,
    description: 'Sticky header and first column, as in JtDataTable.',
  },
  {
    name: 'server / totalItems / filterDebounce',
    type: 'boolean / number / number',
    since: NEW,
    description: 'Server mode with update:options, as in JtDataTable.',
  },
];

const apiTexts: ApiRow[] = [
  {
    name: 'addLabel, editLabel, deleteLabel, saveLabel, cancelLabel',
    type: 'string',
    description: 'Button texts.',
  },
  {
    name: 'duplicateLabel, revertLabel, saveAllLabel, discardLabel, deleteSelectedLabel, importLabel, exportLabel, columnsLabel, undoLabel, dismissLabel',
    type: 'string',
    since: NEW,
    description: 'Button texts of the new features.',
  },
  {
    name: 'discardText, discardAllText, deleteText, deleteSelectedText, revertText, importReplaceText',
    type: 'string',
    since: NEW,
    description: 'Confirmation questions; {count} is replaced where it applies.',
  },
  {
    name: 'selectedText, pendingText, deletedText, importIssuesText, importInvalidText, importUnknownText, lineLabel, errorText',
    type: 'string',
    since: NEW,
    description:
      'Status texts; {count}, {column}, {value} and {line} are replaced where they apply.',
  },
];

const apiEvents: ApiRow[] = [
  { name: 'update:items', type: 'any[]', description: 'The updated list (v-model:items).' },
  { name: 'add', type: 'row', description: 'Emitted after a new row is saved.' },
  { name: 'update', type: 'row', description: 'Emitted after an existing row is saved.' },
  { name: 'delete', type: 'row', description: 'Emitted after a row is deleted.' },
  {
    name: 'import',
    type: 'JtImportResult',
    since: NEW,
    description:
      '{ added, updated, issues, cancelled } after an import, also when import-handler took it over.',
  },
  {
    name: 'update:options',
    type: 'JtTableOptions',
    since: NEW,
    description: 'Server mode: load items for this page, sort and filters.',
  },
];

const apiSlots: ApiRow[] = [
  {
    name: '#empty',
    type: '{ filtered, clearFilters }',
    since: '0.12.0',
    description:
      'Replaces noDataText, e.g. with a JtEmptyState. filtered is true when the filters hide every row.',
  },
  {
    name: '#<key> / #cell:<key>',
    type: '{ row, value, column, index }',
    description: 'Custom display of a cell.',
  },
  {
    name: '#edit:<key>',
    type: '{ row, value, update, error, column, isNew }',
    since: NEW,
    description: 'Custom edit field for a column; call update(value) to change it.',
  },
  {
    name: '#expanded',
    type: '{ row, index, collapse }',
    since: NEW,
    description: 'Details area under a row; giving it makes rows expandable.',
  },
  {
    name: '#bulk-actions',
    type: '{ selected, rows, clear }',
    since: NEW,
    description: 'Extra buttons next to Delete selected while rows are selected.',
  },
];

const apiExpose: ApiRow[] = [
  {
    name: 'hasUnsavedChanges',
    type: 'boolean',
    since: NEW,
    description: 'true while an edit has changes or there are pending changes.',
  },
  {
    name: 'confirmDiscard()',
    type: '() => Promise<boolean>',
    since: NEW,
    description: 'Ask before throwing away unsaved work; true when nothing is left to lose.',
  },
  {
    name: 'saveAll()',
    type: '() => Promise<boolean>',
    since: NEW,
    description: 'Same as the Save all button.',
  },
  {
    name: 'importCsv(source)',
    type: '(text | File) => Promise<JtImportResult>',
    since: NEW,
    description: 'Import CSV text or a file, as the Import CSV button does.',
  },
  {
    name: 'importRows(rows, options?)',
    type: '(rows, { mode?, confirm? }) => Promise<JtImportResult>',
    since: NEW,
    description:
      'Import rows you read yourself with the built-in import: matched by item-key, checked against the rules and kept as pending changes. Issue lines are positions in rows, from 1.',
  },
  {
    name: 'exportCsv(options?)',
    type: "({ rows?: 'all' | 'selected', filename?, download? }) => string",
    since: NEW,
    description:
      'Download (and return) a CSV of the visible columns, with unsaved changes and without rows marked for deletion.',
  },
  {
    name: 'clearSelection(), clearFilters()',
    type: '() => void',
    since: NEW,
    description: 'Clear the selection or the filters.',
  },
];
</script>
