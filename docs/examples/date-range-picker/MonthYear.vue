<template>
  <div class="doc-stack">
    <JtDateRangePicker
      v-model="contract"
      label="Contract period"
      min="2020-01-01"
      max="2035-12-31"
      hint="Click a month or a year in either heading"
      clearable
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDateRangePicker } from '@james-tanuwidjaja/vue3-components';
import type { JtDateRange } from '@james-tanuwidjaja/vue3-components';

const contract = ref<JtDateRange | null>(null);
</script>
