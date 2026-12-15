<template>
  <div class="doc-stack">
    <JtDateTimeRangePicker v-model="booking" label="Room booking" :minute-step="15" clearable />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Start: {{ booking?.start ?? '\u2014' }}
      <br />
      End: {{ booking?.end ?? '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDateTimeRangePicker } from '@james-tanuwidjaja/vue3-components';
import type { JtDateTimeRange } from '@james-tanuwidjaja/vue3-components';

const booking = ref<JtDateTimeRange | null>(null);
</script>
