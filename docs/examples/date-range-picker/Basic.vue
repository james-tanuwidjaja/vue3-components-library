<template>
  <div class="doc-stack">
    <JtDateRangePicker v-model="period" label="Period" placeholder="Pick two days" clearable />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Value: {{ period ?? '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDateRangePicker } from '@james-tanuwidjaja/vue3-components';
import type { JtDateRange } from '@james-tanuwidjaja/vue3-components';

const period = ref<JtDateRange | null>(null);
</script>
