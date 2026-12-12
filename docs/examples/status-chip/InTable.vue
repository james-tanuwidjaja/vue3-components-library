<template>
  <JtDataTable :columns="columns" :items="rows" :pagination="false" :filterable="false">
    <template #status="{ value }">
      <OrderStatus :status="value as OrderStatusValue" />
    </template>
  </JtDataTable>
</template>

<script setup lang="ts">
import { JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import { OrderStatus, type OrderStatusValue } from './OrderStatus';

const columns: JtTableColumn[] = [
  { key: 'number', label: 'Order', type: 'string' },
  { key: 'customer', label: 'Customer', type: 'string' },
  { key: 'total', label: 'Total', type: 'number' },
  { key: 'status', label: 'Status', type: 'string' },
];

const rows = [
  { id: 1, number: 'SO-1042', customer: 'Northwind', total: 1250, status: 'approved' },
  { id: 2, number: 'SO-1043', customer: 'Contoso', total: 320, status: 'pending' },
  { id: 3, number: 'SO-1044', customer: 'Fabrikam', total: 4800, status: 'rejected' },
  { id: 4, number: 'SO-1045', customer: 'Tailspin', total: 75, status: 'draft' },
  { id: 5, number: 'SO-1046', customer: 'Litware', total: 960, status: 'on-hold' },
];
</script>
