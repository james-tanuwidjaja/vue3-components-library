<template>
  <JtSmartTable
    v-model:items="rows"
    v-model:hidden-columns="hidden"
    :columns="columns"
    column-toggle
    sticky-header
    sticky-first-column
    max-height="260px"
    single-expand
  >
    <template #expanded="{ row }">
      <p style="margin: 0">
        {{ row.name }} joined on {{ row.joined }} and works in {{ row.city }}.
      </p>
    </template>
  </JtSmartTable>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtSmartTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name', width: '10rem' },
  { key: 'email', label: 'Email', width: '14rem' },
  { key: 'city', label: 'City', width: '10rem' },
  { key: 'joined', label: 'Joined', type: 'date', width: '10rem' },
  { key: 'salary', label: 'Salary', type: 'money', width: '10rem' },
];

const hidden = ref<string[]>([]);
const names = ['Alice', 'Bob', 'Carol', 'Dan', 'Eve', 'Frank', 'Grace', 'Heidi'];
const rows = ref(
  names.map((name, i) => ({
    id: i + 1,
    name,
    email: `${name.toLowerCase()}@example.com`,
    city: ['Jakarta', 'Bandung', 'Surabaya'][i % 3],
    joined: `2025-0${(i % 9) + 1}-15`,
    salary: 9_000_000 + i * 750_000,
  })),
);
</script>
