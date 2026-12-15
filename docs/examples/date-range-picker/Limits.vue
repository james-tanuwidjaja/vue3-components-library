<template>
  <div class="doc-stack">
    <JtDateRangePicker
      v-model="leave"
      label="Annual leave"
      :min="new Date()"
      :min-days="2"
      :max-days="14"
      :disabled-date="isWeekend"
      :presets="presets"
      hint="2 to 14 days, starting and ending on a working day"
      clearable
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">Value: {{ leave ?? '\u2014' }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { formatISODate, JtDateRangePicker } from '@james-tanuwidjaja/vue3-components';
import type { JtDateRange, JtRangePreset } from '@james-tanuwidjaja/vue3-components';

const leave = ref<JtDateRange | null>(null);

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

/** Monday to Friday, some weeks from now. */
function workWeek(weeks: number): JtDateRange {
  const now = new Date();
  const monday = now.getDate() - ((now.getDay() + 6) % 7) + weeks * 7;
  const day = (date: number) => formatISODate(new Date(now.getFullYear(), now.getMonth(), date));
  return { start: day(monday), end: day(monday + 4) };
}

// A function is called each time the picker opens, so the dates stay current.
const presets: JtRangePreset[] = [
  { label: 'Next week', range: () => workWeek(1) },
  { label: 'In two weeks', range: () => workWeek(2) },
];
</script>
