<template>
  <JtAutocomplete
    v-model="product"
    label="Product"
    placeholder="Search products&hellip;"
    :items="results"
    :searching="searching"
    item-value="sku"
    item-label="name"
    no-filter
    @search="onSearch"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtAutocomplete } from '@james-tanuwidjaja/vue3-components';

interface Product {
  sku: string;
  name: string;
}

const catalog: Product[] = [
  { sku: 'KB-01', name: 'Keyboard' },
  { sku: 'MS-02', name: 'Mouse' },
  { sku: 'MN-27', name: 'Monitor 27"' },
  { sku: 'MN-32', name: 'Monitor 32"' },
  { sku: 'DK-01', name: 'Docking station' },
];

const product = ref<unknown>(null);
const results = ref<Product[]>([]);
const searching = ref(false);

// You load the results yourself, e.g. through a store action, and pass them as items.
async function onSearch(query: string) {
  searching.value = true;
  await new Promise((resolve) => setTimeout(resolve, 300));
  results.value = catalog.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  searching.value = false;
}
</script>
