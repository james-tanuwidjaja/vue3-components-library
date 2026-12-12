<template>
  <div class="doc-row">
    <JtStatusChip v-for="color in colors" :key="color" :color="color" :label="color" />
  </div>
</template>

<script setup lang="ts">
import { JtStatusChip } from '@james-tanuwidjaja/vue3-components';
import type { JtStatusColorName } from '@james-tanuwidjaja/vue3-components';

const colors: JtStatusColorName[] = [
  'neutral',
  'primary',
  'secondary',
  'info',
  'success',
  'warning',
  'danger',
];
</script>
