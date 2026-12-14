<template>
  <div class="doc-stack">
    <JtCheckboxGroup
      v-model="permissions"
      label="Permissions"
      :items="items"
      item-value="key"
      item-label="name"
      direction="vertical"
      select-all
      :rules="[(v) => v.length > 0 || 'Pick at least one permission']"
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">Value: {{ permissions }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtCheckboxGroup } from '@james-tanuwidjaja/vue3-components';

const permissions = ref<string[]>(['orders.read']);
const items = [
  { key: 'orders.read', name: 'View orders' },
  { key: 'orders.write', name: 'Create and edit orders' },
  { key: 'orders.refund', name: 'Refund orders' },
  { key: 'customers.read', name: 'View customers' },
];
</script>
