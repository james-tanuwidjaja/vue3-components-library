<template>
  <div class="doc-stack">
    <JtTimePicker
      v-model="time"
      label="Visit time"
      min="08:00"
      max="17:00"
      :minute-step="15"
      :rules="[required('Pick a time')]"
      hint="Every 15 minutes between 08:00 and 17:00"
      required
      clearable
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">Value: {{ time ?? '\u2014' }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtTimePicker, required } from '@james-tanuwidjaja/vue3-components';

const time = ref<string | null>('09:00');
</script>
