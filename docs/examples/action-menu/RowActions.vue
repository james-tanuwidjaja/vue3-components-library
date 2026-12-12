<template>
  <JtDataTable :columns="columns" :items="rows" :pagination="false" :filterable="false">
    <template #status="{ value }">
      <JtStatusChip :label="value" :color="statusColor[value as Status]" dot />
    </template>
    <template #actions="{ row }">
      <JtActionMenu
        :items="rowActions(row)"
        size="sm"
        :label="`Actions for ${row.number}`"
        @select="onAction($event, row)"
      />
    </template>
  </JtDataTable>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import {
  JtActionMenu,
  JtDataTable,
  JtStatusChip,
  confirm,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtActionMenuAction,
  JtStatusChipColor,
  JtTableColumn,
} from '@james-tanuwidjaja/vue3-components';

type Status = 'Draft' | 'Pending' | 'Approved';
interface Order {
  id: number;
  number: string;
  customer: string;
  status: Status;
}

const statusColor: Record<Status, JtStatusChipColor> = {
  Draft: 'neutral',
  Pending: 'warning',
  Approved: 'success',
};

const columns: JtTableColumn[] = [
  { key: 'number', label: 'Order', type: 'string' },
  { key: 'customer', label: 'Customer', type: 'string' },
  { key: 'status', label: 'Status', type: 'string' },
];

const rows = ref<Order[]>([
  { id: 1, number: 'SO-1001', customer: 'Acme Corp', status: 'Pending' },
  { id: 2, number: 'SO-1002', customer: 'Globex', status: 'Approved' },
  { id: 3, number: 'SO-1003', customer: 'Initech', status: 'Draft' },
]);

// Built per row: approve only what is pending, and approved orders can't be deleted.
function rowActions(order: Order): JtActionMenuAction[] {
  return [
    { value: 'view', label: 'View', icon: 'mdi mdi-eye-outline' },
    {
      value: 'approve',
      label: 'Approve',
      icon: 'mdi mdi-check',
      hidden: order.status !== 'Pending',
    },
    { value: 'duplicate', label: 'Duplicate', icon: 'mdi mdi-content-copy' },
    { divider: true },
    {
      value: 'delete',
      label: 'Delete',
      icon: 'mdi mdi-delete-outline',
      color: 'danger',
      disabled: order.status === 'Approved',
    },
  ];
}

async function onAction(action: JtActionMenuAction, order: Order): Promise<void> {
  switch (action.value) {
    case 'approve':
      order.status = 'Approved';
      notify.success(`${order.number} approved`);
      break;
    case 'delete':
      // <JtDialogProvider /> and <JtToastProvider /> are mounted once in this site's App.vue.
      if (await confirm.danger(`Delete ${order.number}?`)) {
        rows.value = rows.value.filter((row) => row.id !== order.id);
        notify(`${order.number} deleted`);
      }
      break;
    default:
      notify.info(`${action.label}: ${order.number}`);
  }
}
</script>
