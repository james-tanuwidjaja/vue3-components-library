<template>
  <!-- padding="none" lets the table reach the card's edges; the bar keeps 1rem on the sides. -->
  <JtCard title="Open invoices" padding="none">
    <JtDataTable :columns="columns" :items="invoices" :pagination="false" />
    <JtActionBar align="between" :sticky="false">
      <span>
        Total due:
        <strong>{{ total }}</strong>
      </span>
      <JtButton>Send reminders</JtButton>
    </JtActionBar>
  </JtCard>
</template>

<script setup lang="ts">
import { JtActionBar, JtButton, JtCard, JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'id', label: 'Invoice' },
  { key: 'customer', label: 'Customer' },
  { key: 'amount', label: 'Amount', type: 'number' },
];

const invoices = [
  { id: 'INV-104', customer: 'Northwind', amount: 1200 },
  { id: 'INV-107', customer: 'Contoso', amount: 860 },
  { id: 'INV-111', customer: 'Fabrikam', amount: 2340 },
];

const total = invoices.reduce((sum, row) => sum + row.amount, 0).toLocaleString('en');
</script>
