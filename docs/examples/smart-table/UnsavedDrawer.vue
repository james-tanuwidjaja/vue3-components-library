<template>
  <JtButton @click="open = true">Edit price list</JtButton>
  <JtDrawer
    v-model:open="open"
    title="Price list"
    width="40rem"
    :before-close="() => table?.confirmDiscard() ?? true"
  >
    <JtSmartTable ref="table" v-model:items="rows" :columns="columns" batch />
  </JtDrawer>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';

import { JtButton, JtDrawer, JtSmartTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const open = ref(false);
const table = useTemplateRef<InstanceType<typeof JtSmartTable>>('table');

const columns: JtTableColumn[] = [
  { key: 'item', label: 'Item' },
  { key: 'price', label: 'Price', type: 'money' },
];

const rows = ref([
  { id: 1, item: 'Espresso', price: 25000 },
  { id: 2, item: 'Latte', price: 32000 },
]);
</script>
