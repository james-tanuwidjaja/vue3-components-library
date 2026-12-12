<template>
  <div style="display: grid; gap: 0.75rem">
    <div v-for="variant in variants" :key="variant" class="doc-row">
      <JtStatusChip :variant="variant" color="success" :label="variant" />
      <JtStatusChip :variant="variant" color="warning" label="With dot" dot />
      <JtStatusChip :variant="variant" color="danger" label="Small" size="sm" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { JtStatusChip } from '@james-tanuwidjaja/vue3-components';
import type { JtStatusChipVariant } from '@james-tanuwidjaja/vue3-components';

const variants: JtStatusChipVariant[] = ['tonal', 'outlined', 'filled'];
</script>
