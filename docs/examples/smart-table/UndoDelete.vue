<template>
  <JtSmartTable v-model:items="rows" :columns="columns" delete-mode="undo" :addable="false" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtSmartTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
];

const rows = ref([
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
  { id: 3, name: 'Carol', email: 'carol@example.com' },
]);
</script>
