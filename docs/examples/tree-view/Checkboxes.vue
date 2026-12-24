<template>
  <JtTreeView
    v-model="granted"
    :items="permissions"
    item-key="code"
    item-label="name"
    selection-mode="multiple"
    default-expand-all
    label="Permissions"
  />
  <p>v-model: {{ granted }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtTreeView } from '@james-tanuwidjaja/vue3-components';

const permissions = [
  {
    code: 'finance',
    name: 'Finance',
    children: [
      { code: 'invoices.read', name: 'View invoices' },
      { code: 'invoices.approve', name: 'Approve invoices' },
      { code: 'ledger.close', name: 'Close the month (owners only)', disabled: true },
    ],
  },
  {
    code: 'people',
    name: 'People',
    children: [
      { code: 'staff.read', name: 'View employees' },
      { code: 'staff.edit', name: 'Edit employees' },
    ],
  },
];

const granted = ref(['invoices.read', 'staff.read', 'staff.edit']);
</script>
