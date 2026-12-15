<template>
  <div class="doc-stack">
    <JtRadioGroup v-model="handling" :items="handlingOptions" label="Import" />
    <JtSmartTable
      v-model:items="rows"
      :columns="columns"
      :import-mode="mode"
      :import-handler="handling === 'api' ? sendToApi : undefined"
      importable
      exportable
      export-filename="prices.csv"
      batch
    />
    <p class="note">
      Export CSV, delete every column but id and Price, change a few prices and import it back. With
      "Update only", only the prices change and an unknown id is listed.
      {{ handling === 'api' ? apiNote : '' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { JtRadioGroup, JtSmartTable, required } from '@james-tanuwidjaja/vue3-components';
import type {
  JtImportHandler,
  JtImportMode,
  JtTableColumn,
} from '@james-tanuwidjaja/vue3-components';

type Handling = JtImportMode | 'api';
const handling = ref<Handling>('update');
const handlingOptions = [
  { label: 'Update or add', value: 'upsert' },
  { label: 'Add only', value: 'add' },
  { label: 'Update only', value: 'update' },
  { label: 'Your own handler', value: 'api' },
];
const mode = computed<JtImportMode>(() => (handling.value === 'api' ? 'upsert' : handling.value));
const apiNote = 'Your handler gets the rows: here it saves them straight away, with no review.';

const columns: JtTableColumn[] = [
  { key: 'sku', label: 'SKU', rules: [required('SKU is required')] },
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price', type: 'money' },
];

const rows = ref([
  { id: 1, sku: 'A-100', name: 'Bolt', price: 1200 },
  { id: 2, sku: 'A-200', name: 'Nut', price: 450 },
  { id: 3, sku: 'B-100', name: 'Washer', price: 150 },
]);

// Stands in for a bulk endpoint: merge by id on the "server" and reload the rows.
// To review them as pending changes instead, call context.apply(rows).
const sendToApi: JtImportHandler = async (imported) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const byId = new Map(rows.value.map((row) => [row.id, row]));
  let nextId = Math.max(...byId.keys()) + 1;
  for (const row of imported) {
    const saved = row.id != null ? byId.get(row.id) : undefined;
    if (saved) Object.assign(saved, row);
    else rows.value.push({ sku: '', name: '', price: 0, ...row, id: nextId++ });
  }
};
</script>

<style scoped>
.note {
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
