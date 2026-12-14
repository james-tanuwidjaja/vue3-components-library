<template>
  <div class="doc-row">
    <JtButton @click="open('right')">Open on the right</JtButton>
    <JtButton variant="outlined" @click="open('left')">Open on the left</JtButton>
  </div>

  <JtDrawer v-model:open="show" title="Order #1042" :side="side">
    <JtDescriptionList :items="items" :data="order" :columns="1" />

    <template #footer="{ close }">
      <JtButton variant="text" @click="close">Close</JtButton>
    </template>
  </JtDrawer>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtDescriptionList, JtDrawer } from '@james-tanuwidjaja/vue3-components';
import type { JtDescriptionItem, JtDrawerSide } from '@james-tanuwidjaja/vue3-components';

const show = ref(false);
const side = ref<JtDrawerSide>('right');

function open(from: JtDrawerSide): void {
  side.value = from;
  show.value = true;
}

const order = {
  customer: 'Acme Ltd',
  placed: '2026-12-01',
  total: '1.285,00',
  shipping: 'Express',
  address: 'Jl. Sudirman 21\nJakarta 10220',
};

const items: JtDescriptionItem[] = [
  { key: 'customer', label: 'Customer' },
  { key: 'placed', label: 'Placed', type: 'date' },
  { key: 'total', label: 'Total' },
  { key: 'shipping', label: 'Shipping' },
  { key: 'address', label: 'Address' },
];
</script>
