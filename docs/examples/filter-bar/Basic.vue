<template>
  <JtFilterBar v-model="values" :filters="filters" />
  <p>v-model: {{ values }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  JtFilterBar,
  type JtFilterField,
  type JtFilterValues,
} from '@james-tanuwidjaja/vue3-components';

const filters: JtFilterField[] = [
  { key: 'search', label: 'Search', placeholder: 'Order or customer' },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    items: ['Pending', 'Shipped', 'Delivered'],
    multiple: true,
    placeholder: 'All',
  },
  { key: 'placed', label: 'Placed', type: 'date-range', width: '17rem' },
  { key: 'late', label: 'Late only', type: 'boolean', width: '9rem' },
];

const values = ref<JtFilterValues>({ status: ['Pending'] });
</script>
