<template>
  <div class="doc-stack">
    <JtAutocomplete
      v-model="customerId"
      label="Customer"
      placeholder="Type a name&hellip;"
      :search="searchCustomers"
      :initial-items="[{ id: 7, name: 'Grace Hopper' }]"
      item-value="id"
      item-label="name"
      clearable
    >
      <template #option="{ item }">
        <strong>{{ (item as Customer).name }}</strong>
        <span style="color: var(--color-jt-muted)">&middot; {{ (item as Customer).city }}</span>
      </template>
    </JtAutocomplete>
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Value: {{ customerId ?? '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtAutocomplete } from '@james-tanuwidjaja/vue3-components';

// The model holds the id only; initial-items gives its label before any search.
const customerId = ref<unknown>(7);

interface Customer {
  id: number;
  name: string;
  city: string;
}

const customers: Customer[] = [
  { id: 1, name: 'Ada Lovelace', city: 'London' },
  { id: 2, name: 'Alan Turing', city: 'Manchester' },
  { id: 3, name: 'Margaret Hamilton', city: 'Boston' },
  { id: 4, name: 'Linus Torvalds', city: 'Portland' },
  { id: 5, name: 'Barbara Liskov', city: 'Cambridge' },
  { id: 6, name: 'Donald Knuth', city: 'Stanford' },
  { id: 7, name: 'Grace Hopper', city: 'Arlington' },
];

// Stands in for your API, e.g. fetch(`/api/customers?q=${query}`, { signal }).
async function searchCustomers(query: string, { signal }: { signal: AbortSignal }) {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 400);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
  const text = query.toLowerCase();
  return customers.filter((customer) => customer.name.toLowerCase().includes(text));
}
</script>
