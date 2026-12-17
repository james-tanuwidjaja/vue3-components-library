<template>
  <JtKanban
    v-model="orders"
    :columns="columns"
    item-column="stage"
    item-title="customer"
    :can-move="canMove"
    empty-text="No orders"
    label="Order pipeline"
  >
    <template #card="{ item }">
      <strong class="rules-demo__title">{{ item.customer }}</strong>
      <span class="rules-demo__meta">#{{ item.id }} &middot; {{ item.items }} items</span>
    </template>
    <template #column-footer="{ column }">
      <JtButton v-if="column.value === 'new'" variant="text" size="sm" @click="addOrder">
        <i class="mdi mdi-plus" aria-hidden="true" />
        Add order
      </JtButton>
    </template>
  </JtKanban>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtButton, JtKanban, type JtKanbanColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtKanbanColumn[] = [
  { value: 'new', title: 'New' },
  { value: 'picking', title: 'Picking', limit: 2 },
  { value: 'packed', title: 'Packed' },
  { value: 'shipped', title: 'Shipped', color: 'success' },
];

const orders = ref([
  { id: 10422, customer: 'Harbor Cafe', items: 3, stage: 'new' },
  { id: 10423, customer: 'Lumen Studio', items: 12, stage: 'new' },
  { id: 10418, customer: 'Northwind', items: 1, stage: 'picking' },
  { id: 10401, customer: 'Blue Fern', items: 6, stage: 'shipped' },
]);

// Shipped orders stay shipped, and nothing skips picking.
const order = columns.map((c) => c.value);
function canMove(_order: unknown, from: string | number, to: string | number): boolean {
  if (from === 'shipped') return false;
  return order.indexOf(to) <= order.indexOf(from) + 1;
}

let next = 10424;
function addOrder(): void {
  orders.value = [
    ...orders.value,
    { id: next++, customer: 'Walk-in customer', items: 1, stage: 'new' },
  ];
}
</script>

<style scoped>
.rules-demo__title {
  font-size: 0.875rem;
  font-weight: 600;
}
.rules-demo__meta {
  font-size: 0.75rem;
  color: var(--color-jt-muted);
}
</style>
