<template>
  <div>
    <div class="doc-stack" style="margin-bottom: 1rem">
      <JtDateRangePicker
        v-model="period"
        label="Order date"
        placeholder="All orders"
        :max="today"
        presets
        clearable
      />
    </div>
    <JtDataTable :columns="columns" :items="filtered" :filterable="false" :page-size="5" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { formatISODate, JtDataTable, JtDateRangePicker } from '@james-tanuwidjaja/vue3-components';
import type { JtDateRange, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const today = new Date();
const daysAgo = (days: number) =>
  formatISODate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - days));

const columns: JtTableColumn[] = [
  { key: 'number', label: 'Order', type: 'string' },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'total', label: 'Total', type: 'number' },
];

const orders = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  number: `SO-${1024 - i}`,
  date: daysAgo(i * 3),
  total: 120 + ((i * 37) % 400),
}));

const period = ref<JtDateRange | null>({ start: daysAgo(6), end: daysAgo(0) });

// YYYY-MM-DD strings sort and compare as they are.
const filtered = computed(() => {
  const range = period.value;
  return range ? orders.filter((o) => o.date >= range.start && o.date <= range.end) : orders;
});
</script>
