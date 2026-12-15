<template>
  <div style="display: grid; gap: 0.75rem; max-width: 24rem">
    <JtToast
      v-if="visible"
      title="Payment received"
      message="Invoice INV-2207 is now paid."
      color="success"
      action="View"
      @close="onClose"
    />
    <JtButton v-else variant="outlined" @click="visible = true">Show it again</JtButton>
    <span style="font-size: 0.875rem">Last close reason: {{ lastReason }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtToast } from '@james-tanuwidjaja/vue3-components';

const visible = ref(true);
const lastReason = ref('\u2014');

function onClose(reason: string): void {
  lastReason.value = reason;
  visible.value = false;
}
</script>
