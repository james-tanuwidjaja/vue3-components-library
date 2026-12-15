<template>
  <JtDataTable
    v-model:hidden-columns="hidden"
    :columns="columns"
    :items="rows"
    :pagination="false"
    max-height="320px"
    column-toggle
    exportable
    export-filename="employees.csv"
    sticky-header
    sticky-first-column
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

// Save this (e.g. in localStorage) to remember the user's columns.
const hidden = ref<string[]>(['phone']);

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name', width: '10rem' },
  { key: 'department', label: 'Department' },
  { key: 'title', label: 'Title' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'city', label: 'City' },
  { key: 'joined', label: 'Joined', type: 'date' },
  { key: 'salary', label: 'Salary', type: 'number' },
];

const rows = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: ['Alice', 'Bob', 'Carol', 'Dave', 'Erin'][i % 5] + ' ' + (i + 1),
  department: ['Finance', 'Sales', 'Engineering'][i % 3],
  title: ['Analyst', 'Manager', 'Engineer', 'Lead'][i % 4],
  email: `employee${i + 1}@example.com`,
  phone: `+62 812 0000 ${String(1000 + i)}`,
  city: ['Jakarta', 'Surabaya', 'Bandung', 'Medan'][i % 4],
  joined: `20${String(15 + (i % 10))}-0${1 + (i % 9)}-15`,
  salary: 4000 + i * 150,
}));
</script>
