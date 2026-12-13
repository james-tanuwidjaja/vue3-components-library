<template>
  <div class="doc-stack">
    <JtDatePicker
      v-model="delivery"
      label="Delivery date"
      :min="new Date()"
      :disabled-date="isClosed"
      hint="No deliveries on weekends and holidays"
      clearable
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { formatISODate, JtDatePicker } from '@james-tanuwidjaja/vue3-components';

const delivery = ref<string | null>(null);

const holidays = ['2026-12-25', '2027-01-01'];
const isClosed = (date: Date) =>
  date.getDay() === 0 || date.getDay() === 6 || holidays.includes(formatISODate(date));
</script>
