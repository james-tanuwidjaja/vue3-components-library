<template>
  <JtDataTable :columns="columns" :items="orders" :page-size="5" />
</template>

<script setup lang="ts">
import { JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

// "Total" follows createJt({ locale: { money } }); "Total (USD)" overrides it for this column.
const columns: JtTableColumn[] = [
  { key: 'order', label: 'Order' },
  { key: 'total', label: 'Total', type: 'money', money: { symbol: 'Rp ', precision: 0 } },
  {
    key: 'usd',
    label: 'Total (USD)',
    type: 'money',
    money: { symbol: '$', thousands: ',', decimal: '.' },
  },
];

const orders = [
  { id: 1, order: 'SO-1001', total: 1250000, usd: 79.5 },
  { id: 2, order: 'SO-1002', total: 89000, usd: 5.66 },
  { id: 3, order: 'SO-1003', total: 15400000, usd: 979.2 },
  { id: 4, order: 'SO-1004', total: -250000, usd: -15.9 },
];
</script>
