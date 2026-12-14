<template>
  <div class="doc-stack">
    <JtCheckboxGroup v-model="channels" label="Notify me by" :items="items" />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">Value: {{ channels }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtCheckboxGroup } from '@james-tanuwidjaja/vue3-components';

const channels = ref<string[]>(['email']);
const items = [
  { label: 'Email', value: 'email' },
  { label: 'SMS', value: 'sms' },
  { label: 'Push notification', value: 'push' },
];
</script>
