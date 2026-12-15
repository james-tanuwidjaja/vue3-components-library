<template>
  <JtSmartTable
    v-model:items="rows"
    :columns="columns"
    :save="save"
    :remove="remove"
    :page-size="5"
  />
  <p class="note">
    Saving waits 600 ms like a real request. Try the name &ldquo;Taken&rdquo; to see an error from
    the server on its cell, or a price over 1,000,000 for an error on the row.
  </p>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtSmartTable, required } from '@james-tanuwidjaja/vue3-components';
import type { JtSmartTableSaveContext, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Product', rules: [required('Name is required')] },
  { key: 'price', label: 'Price', type: 'money', money: { symbol: 'Rp ', precision: 0 } },
];

const rows = ref([
  { id: 1, name: 'Coffee beans', price: 125000 },
  { id: 2, name: 'Paper filters', price: 35000 },
]);

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));
let nextId = 3;

// Stands in for your API: reject with { errors } for cell errors, or an Error for the row.
async function save(row: any, { isNew }: JtSmartTableSaveContext) {
  await wait();
  if (row.name === 'Taken') throw { errors: { name: 'This name is already used' } };
  if (row.price > 1_000_000) throw new Error('Prices over 1,000,000 need approval.');
  return isNew ? { ...row, id: nextId++ } : row;
}

async function remove() {
  await wait();
}
</script>

<style scoped>
.note {
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
