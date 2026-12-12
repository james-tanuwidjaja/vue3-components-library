<template>
  <JtDataTable :columns="columns" :items="rows" :pagination="false" :filterable="false">
    <template #queue="{ row, value }">
      <span class="doc-row" style="gap: 0.5rem">
        {{ value }}
        <JtBadge v-if="row.isNew" content="New" color="info" size="sm" />
      </span>
    </template>
    <template #open="{ value }">
      <JtBadge :content="value" :color="loadColor(value)" show-zero />
    </template>
    <template #status="{ value }">
      <JtStatusChip
        :label="value ? 'Active' : 'Paused'"
        :color="value ? 'success' : 'neutral'"
        dot
      />
    </template>
  </JtDataTable>
</template>

<script setup lang="ts">
import { JtBadge, JtDataTable, JtStatusChip } from '@james-tanuwidjaja/vue3-components';
import type { JtBadgeColor, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'queue', label: 'Support queue', type: 'string' },
  { key: 'open', label: 'Open tickets', type: 'number' },
  { key: 'status', label: 'Status', type: 'boolean' },
];

const rows = [
  { id: 1, queue: 'Billing', open: 3, status: true, isNew: false },
  { id: 2, queue: 'Shipping', open: 18, status: true, isNew: false },
  { id: 3, queue: 'Returns', open: 0, status: false, isNew: false },
  { id: 4, queue: 'Enterprise', open: 124, status: true, isNew: true },
];

function loadColor(open: number): JtBadgeColor {
  if (open === 0) return 'neutral';
  return open > 10 ? 'danger' : 'warning';
}
</script>
