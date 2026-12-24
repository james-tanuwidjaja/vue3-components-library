<template>
  <JtFilterBar v-model="values" v-model:saved="saved" :filters="filters">
    <!-- Any field of your own: call update() with the new value. -->
    <template #filter-minTotal="{ filter, value, update }">
      <JtMoneyField
        :model-value="value"
        :label="filter.label"
        prefix="$"
        density="compact"
        @update:model-value="update"
      />
    </template>
  </JtFilterBar>
  <p>v-model: {{ values }}</p>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  JtFilterBar,
  JtMoneyField,
  type JtFilterField,
  type JtFilterValues,
  type JtSavedFilter,
} from '@james-tanuwidjaja/vue3-components';

const filters: JtFilterField[] = [
  { key: 'channel', label: 'Channel', type: 'select', items: ['Web', 'Store'], placeholder: 'All' },
  { key: 'minTotal', label: 'Total from' },
];

const values = ref<JtFilterValues>({});

// You keep the list: here in localStorage, in a real app often in your API per user.
const KEY = 'jt-docs-filters';
const saved = ref<JtSavedFilter[]>(
  JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? [
    { name: 'Big web orders', values: { channel: 'Web', minTotal: 500 } },
  ],
);
watch(saved, (list) => localStorage.setItem(KEY, JSON.stringify(list)));
</script>
