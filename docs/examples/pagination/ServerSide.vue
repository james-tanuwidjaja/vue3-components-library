<template>
  <div class="doc-stack">
    <ul class="pagination-demo">
      <li v-for="order in orders" :key="order.id">
        <span>Order #{{ order.id }}</span>
        <span>{{ order.customer }}</span>
      </li>
    </ul>
    <JtPagination
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="total"
      :page-size-options="[5, 10, 25]"
      :disabled="loading"
      @change="load"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtPagination } from '@james-tanuwidjaja/vue3-components';

interface Order {
  id: number;
  customer: string;
}

const customers = ['Ada', 'Grace', 'Linus', 'Margaret', 'Alan', 'Barbara'];

// Stands in for your API: returns one page and the total count.
async function fetchOrders(page: number, size: number) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const total = 57;
  const start = (page - 1) * size;
  const items = Array.from({ length: Math.max(0, Math.min(size, total - start)) }, (_, i) => ({
    id: 1000 + start + i,
    customer: customers[(start + i) % customers.length],
  }));
  return { items, total };
}

const page = ref(1);
const pageSize = ref(5);
const total = ref(0);
const orders = ref<Order[]>([]);
const loading = ref(false);

async function load({ page, pageSize }: { page: number; pageSize: number }) {
  loading.value = true;
  const result = await fetchOrders(page, pageSize);
  orders.value = result.items;
  total.value = result.total;
  loading.value = false;
}

void load({ page: page.value, pageSize: pageSize.value });
</script>

<style scoped>
.pagination-demo {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}
.pagination-demo li {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0.25rem;
  border-bottom: 1px solid var(--color-jt-border);
}
</style>
