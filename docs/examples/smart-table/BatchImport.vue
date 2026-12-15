<template>
  <JtSmartTable
    v-model:items="rows"
    v-model:selected="selected"
    :columns="columns"
    :save-all="saveAll"
    batch
    selectable
    importable
    exportable
    export-filename="stock.csv"
    :page-size="5"
  />
  <p class="note">
    Edit, add or delete a few rows, then Save all or Discard. Export CSV, change the file and import
    it back: rows with an existing id update those rows (columns left out of the file keep their
    values), the others are added, and lines that fail a rule are listed. A quantity under 0 fails
    on the server.
  </p>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtSmartTable, required } from '@james-tanuwidjaja/vue3-components';
import type {
  JtRowKey,
  JtSmartTableChanges,
  JtTableColumn,
} from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'sku', label: 'SKU', rules: [required('SKU is required')] },
  { key: 'name', label: 'Name' },
  { key: 'qty', label: 'Quantity', type: 'number' },
  { key: 'cost', label: 'Unit cost', type: 'money' },
];

const rows = ref([
  { id: 1, sku: 'A-100', name: 'Bolt', qty: 500, cost: 1200 },
  { id: 2, sku: 'A-200', name: 'Nut', qty: 800, cost: 450 },
  { id: 3, sku: 'B-100', name: 'Washer', qty: 1200, cost: 150 },
]);
const selected = ref<JtRowKey[]>([]);
let nextId = 4;

// Stands in for one bulk request; errors are matched to rows by position.
async function saveAll(changes: JtSmartTableChanges) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const check = (row: any) => (row.qty < 0 ? { qty: 'Must be 0 or more' } : null);
  const errors = { added: changes.added.map(check), updated: changes.updated.map(check) };
  if ([...errors.added, ...errors.updated].some(Boolean)) throw { errors };
  return { added: changes.added.map((row) => ({ ...row, id: nextId++ })) };
}
</script>

<style scoped>
.note {
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
