<template>
  <JtDataTable
    :columns="columns"
    :items="items"
    :total-items="total"
    :loading="loading"
    :page-size="5"
    server
    @update:options="load"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn, JtTableOptions } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'id', label: 'ID', type: 'number', width: '5rem' },
  { key: 'name', label: 'Name' },
  { key: 'city', label: 'City' },
];

const items = ref<any[]>([]);
const total = ref(0);
const loading = ref(false);

// update:options fires on mount and whenever the page, sort or filters change.
async function load(options: JtTableOptions) {
  loading.value = true;
  const result = await fakeApi(options);
  items.value = result.items;
  total.value = result.total;
  loading.value = false;
}

// Stands in for something like GET /api/customers?page=2&pageSize=5&sort=name&order=asc&name=al
const all = Array.from({ length: 137 }, (_, i) => ({
  id: i + 1,
  name: ['Alice', 'Bob', 'Carol', 'Dave', 'Erin', 'Frank'][i % 6] + ' ' + (i + 1),
  city: ['Jakarta', 'Surabaya', 'Bandung', 'Medan'][i % 4],
}));

async function fakeApi({ page, pageSize, sort, filters }: JtTableOptions) {
  await new Promise((resolve) => setTimeout(resolve, 400));
  let rows = all.filter((row) =>
    Object.entries(filters).every(
      ([key, value]) =>
        value == null ||
        value === '' ||
        String(row[key as keyof typeof row])
          .toLowerCase()
          .includes(String(value).toLowerCase()),
    ),
  );
  if (sort.key && sort.direction) {
    const key = sort.key as keyof (typeof all)[number];
    const factor = sort.direction === 'asc' ? 1 : -1;
    rows = [...rows].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * factor);
  }
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };
}
</script>
