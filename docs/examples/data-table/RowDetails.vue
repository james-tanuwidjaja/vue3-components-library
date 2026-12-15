<template>
  <JtDataTable
    v-model:expanded="expanded"
    :columns="columns"
    :items="orders"
    :page-size="5"
    :filterable="false"
  >
    <template #expanded="{ row }">
      <JtDescriptionList :items="details" :data="row" />
    </template>
  </JtDataTable>
  <p style="margin-top: 0.75rem; font-size: 0.8125rem; color: var(--color-jt-muted)">
    Open: {{ expanded.join(', ') || 'none' }}
  </p>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDataTable, JtDescriptionList } from '@james-tanuwidjaja/vue3-components';
import type {
  JtDescriptionItem,
  JtRowKey,
  JtTableColumn,
} from '@james-tanuwidjaja/vue3-components';

const expanded = ref<JtRowKey[]>([]);

// The table shows a few columns; the rest of the record goes in the details.
const columns: JtTableColumn[] = [
  { key: 'id', label: 'Order', width: '7rem' },
  { key: 'customer', label: 'Customer' },
  { key: 'total', label: 'Total', type: 'number', format: (v: number) => `$${v.toFixed(2)}` },
];

const details: JtDescriptionItem[] = [
  { key: 'email', label: 'Email' },
  { key: 'placed', label: 'Placed', type: 'date' },
  { key: 'shipping', label: 'Ship to' },
  { key: 'items', label: 'Items' },
  { key: 'notes', label: 'Notes' },
];

const orders = Array.from({ length: 8 }, (_, i) => ({
  id: `SO-${1040 + i}`,
  customer: ['Acme Ltd', 'Globex', 'Initech', 'Umbrella'][i % 4],
  total: 120 + i * 37.5,
  email: `orders${i + 1}@example.com`,
  placed: `2026-12-${String(i + 1).padStart(2, '0')}`,
  shipping: ['Jakarta', 'Surabaya', 'Bandung', 'Medan'][i % 4],
  items: 1 + (i % 3),
  notes: i % 2 ? 'Leave at reception.' : null,
}));
</script>
