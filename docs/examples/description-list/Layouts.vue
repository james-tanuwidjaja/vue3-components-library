<template>
  <div class="doc-row" style="margin-bottom: 1rem">
    <JtSwitch v-model="horizontal" label="Labels beside values" />
    <JtSwitch v-model="divided" label="Divided" />
  </div>
  <JtDescriptionList
    :items="items"
    :columns="horizontal ? 1 : 3"
    :layout="horizontal ? 'horizontal' : 'vertical'"
    :divided="divided"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDescriptionList, JtSwitch } from '@james-tanuwidjaja/vue3-components';
import type { JtDescriptionItem } from '@james-tanuwidjaja/vue3-components';

const horizontal = ref(false);
const divided = ref(false);

// No data record: each item carries its own value.
const items: JtDescriptionItem[] = [
  { key: 'name', label: 'Name', value: 'Alice Moreau' },
  { key: 'email', label: 'Email', value: 'alice@example.com' },
  { key: 'phone', label: 'Phone', value: '+62 21 555 0142' },
  { key: 'team', label: 'Team', value: 'Finance' },
  { key: 'manager', label: 'Manager', value: 'Carol Diaz' },
  { key: 'started', label: 'Started', value: '2023-04-03', type: 'date' },
];
</script>
