<template>
  <div class="doc-row">
    <JtButton @click="schedule">Schedule a delivery</JtButton>
    <span style="font-size: 0.875rem">Result: {{ result }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, openDialog } from '@james-tanuwidjaja/vue3-components';

import ScheduleDialog from './ScheduleDialog.vue';

const result = ref('\u2014');

async function schedule(): Promise<void> {
  const picked = await openDialog<string | undefined>(ScheduleDialog);
  result.value = picked ?? 'cancelled';
}
</script>
