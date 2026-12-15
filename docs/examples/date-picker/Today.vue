<template>
  <div class="doc-stack">
    <JtDatePicker
      v-model="dueDate"
      label="Due date"
      hint="Open the calendar and press Today to come back to today's date"
    />
    <JtDatePicker
      v-model="pastDate"
      label="Past date only"
      :max="yesterday"
      hint="Today is after max, so the Today button is disabled"
    />
    <JtDatePicker v-model="plainDate" label="No Today button" :today-button="false" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDatePicker } from '@james-tanuwidjaja/vue3-components';

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
const dueDate = ref<string | null>('2019-03-08');
const pastDate = ref<string | null>(null);
const plainDate = ref<string | null>(null);
</script>
