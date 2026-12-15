<template>
  <JtDataTable
    ref="table"
    v-model:selected="selected"
    :columns="columns"
    :items="rows"
    :page-size="5"
    selectable
  >
    <template #bulk-actions="{ rows: picked, clear }">
      <JtButton size="sm" variant="tonal" @click="table?.exportCsv({ rows: 'selected' })">
        Export selected
      </JtButton>
      <JtButton size="sm" variant="tonal" @click="remove(picked, clear)">Delete</JtButton>
    </template>
  </JtDataTable>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';

import { JtButton, JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtRowKey, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const table = useTemplateRef<InstanceType<typeof JtDataTable>>('table');
const selected = ref<JtRowKey[]>([]);

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'active', label: 'Active', type: 'boolean' },
];

const rows = ref(
  Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    name: ['Alice', 'Bob', 'Carol', 'Dave'][i % 4] + ' ' + (i + 1),
    email: `user${i + 1}@example.com`,
    active: i % 3 !== 0,
  })),
);

function remove(picked: { id: number }[], clear: () => void) {
  const ids = new Set(picked.map((row) => row.id));
  rows.value = rows.value.filter((row) => !ids.has(row.id));
  clear();
}
</script>
