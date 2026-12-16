<template>
  <div class="ex-view">
    <JtPageHeader title="Products" :subtitle="`${products.length} products in the catalog`">
      <template #actions>
        <JtButton @click="create">
          <template #prepend><i class="mdi mdi-plus" aria-hidden="true"></i></template>
          New product
        </JtButton>
      </template>
    </JtPageHeader>

    <p class="ex-muted">
      Edit prices and stock in place, then Save all once. Type in a filter that matches nothing to
      see the empty state.
    </p>

    <JtSmartTable
      v-model:items="products"
      :columns="columns"
      :save-all="saveAll"
      :addable="false"
      batch
      :page-size="8"
    >
      <template #empty="{ filtered, clearFilters }">
        <JtEmptyState
          v-if="filtered"
          type="search"
          size="sm"
          title="No matching products"
          description="Try another name or SKU."
        >
          <template #actions>
            <JtButton size="sm" variant="tonal" @click="clearFilters">Clear filters</JtButton>
          </template>
        </JtEmptyState>
        <JtEmptyState v-else size="sm" title="No products yet" />
      </template>
    </JtSmartTable>
  </div>
</template>

<script setup lang="ts">
import {
  JtButton,
  JtEmptyState,
  JtPageHeader,
  JtSmartTable,
  min,
  notify,
  openDialog,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type { JtSmartTableChanges, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import NewProductDialog from './NewProductDialog.vue';
import { MONEY, delay, type Product } from './data';

const products = defineModel<Product[]>('products', { required: true });

const columns: JtTableColumn<Product>[] = [
  { key: 'sku', label: 'SKU', width: '7rem', rules: [required()] },
  { key: 'name', label: 'Name', rules: [required()] },
  { key: 'price', label: 'Price', type: 'money', money: MONEY, rules: [required(), min(0.01)] },
  { key: 'stock', label: 'Stock', type: 'number', rules: [min(0, "Stock can't be negative")] },
  { key: 'active', label: 'Active', type: 'boolean' },
];

let nextId = 1000;

// Stands in for one bulk request to your API.
async function saveAll(changes: JtSmartTableChanges<Product>) {
  await delay(700);
  const count = changes.added.length + changes.updated.length + changes.deleted.length;
  notify.success(`${count} product changes saved.`);
  // New rows get their ids from the "server".
  return { added: changes.added.map((row) => ({ ...row, id: nextId++ })) };
}

async function create(): Promise<void> {
  const product = await openDialog<Omit<Product, 'id'> | undefined>(NewProductDialog);
  if (!product) return;
  products.value = [{ ...product, id: nextId++ }, ...products.value];
  notify.success(`${product.name} was added to the catalog.`, { title: 'Product created' });
}
</script>
