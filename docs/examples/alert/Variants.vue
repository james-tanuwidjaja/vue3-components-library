<template>
  <div style="display: grid; gap: 0.75rem">
    <JtAlert v-for="variant in variants" :key="variant" :variant="variant" color="warning">
      <code>{{ variant }}</code>
      : the trial ends in 3 days.
    </JtAlert>
  </div>
</template>

<script setup lang="ts">
import { JtAlert } from '@james-tanuwidjaja/vue3-components';
import type { JtAlertVariant } from '@james-tanuwidjaja/vue3-components';

const variants: JtAlertVariant[] = ['tonal', 'outlined', 'filled'];
</script>
