<template>
  <div class="doc-row">
    <JtButton
      v-for="position in positions"
      :key="position"
      variant="tonal"
      color="secondary"
      @click="notify(`Shown at ${position}`, { position })"
    >
      {{ position }}
    </JtButton>
  </div>
</template>

<script setup lang="ts">
import { JtButton, notify } from '@james-tanuwidjaja/vue3-components';
import type { JtToastPosition } from '@james-tanuwidjaja/vue3-components';

const positions: JtToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];
</script>
