<template>
  <div class="doc-stack">
    <JtDateTimeRangePicker
      v-model:start="filter.from"
      v-model:end="filter.to"
      label="Log entries"
      display-format="DD/MM/YYYY hh:mm a"
      :presets="presets"
      clearable
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">{{ filter }}</p>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';

import { JtDateTimeRangePicker } from '@james-tanuwidjaja/vue3-components';
import type { JtDateTimeRange, JtRangePreset } from '@james-tanuwidjaja/vue3-components';

const filter = reactive({ from: null as Date | null, to: null as Date | null });

const lastHours = (hours: number) => (): JtDateTimeRange => ({
  start: new Date(Date.now() - hours * 60 * 60 * 1000),
  end: new Date(),
});

const presets: JtRangePreset<JtDateTimeRange>[] = [
  { label: 'Last hour', range: lastHours(1) },
  { label: 'Last 8 hours', range: lastHours(8) },
  { label: 'Last 24 hours', range: lastHours(24) },
];
</script>
