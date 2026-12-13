<template>
  <JtDataTable :columns="columns" :items="rows" :page-size="5" />
</template>

<script setup lang="ts">
import { JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'number', label: 'Invoice', type: 'string' },
  { key: 'issued', label: 'Issued', type: 'date', filter: 'range', width: '17rem' },
  { key: 'due', label: 'Due', type: 'date' },
];

const rows = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  number: `INV-${200 + i}`,
  issued: `2026-${String(1 + (i % 6)).padStart(2, '0')}-10`,
  due: `2026-${String(2 + (i % 6)).padStart(2, '0')}-10`,
}));
</script>
