<template>
  <div class="doc-stack">
    <JtTimePicker v-model="start" label="Shift starts" placeholder="Type 0830 or pick" clearable />
    <JtTimePicker v-model="end" label="Shift ends" display-format="hh:mm a" clearable />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Values: {{ start ?? '\u2014' }} &middot; {{ end ?? '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtTimePicker } from '@james-tanuwidjaja/vue3-components';

const start = ref<string | null>(null);
const end = ref<string | null>('17:30');
</script>
