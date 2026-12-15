<template>
  <JtSmartTable
    v-model:items="rows"
    :columns="columns"
    :default-row="defaultRow"
    :can-edit="(row) => !row.archived"
    :can-delete="(row) => !row.archived"
    duplicable
  >
    <template #edit:notes="{ value, update, error }">
      <JtTextarea
        :model-value="value ?? ''"
        :error-messages="error"
        :rows="1"
        density="compact"
        @update:model-value="update"
      />
    </template>
  </JtSmartTable>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtSmartTable, JtTextarea, formatISODate } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'title', label: 'Task' },
  { key: 'due', label: 'Due', type: 'date' },
  { key: 'notes', label: 'Notes', sortable: false },
  { key: 'archived', label: 'Archived', type: 'boolean' },
];

// A function, so each new row gets today's date at the time Add is clicked.
const defaultRow = () => ({ due: formatISODate(new Date()), archived: false });

const rows = ref([
  { id: 1, title: 'Send invoices', due: '2026-12-18', notes: 'Q4 clients', archived: false },
  { id: 2, title: 'Close November', due: '2026-12-01', notes: null, archived: true },
]);
</script>
