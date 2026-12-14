<template>
  <div class="doc-row">
    <JtProgress variant="circular" :value="25" size="sm" label="Step 1 of 4" />
    <JtProgress variant="circular" :value="60" show-value label="Sync" />
    <JtProgress
      variant="circular"
      :value="85"
      color="success"
      size="lg"
      show-value
      label="Tasks done"
    />
    <JtProgress variant="circular" :value="5" :max="8" :size="80" color="info" label="Approvals">
      <template #default="{ value, max }">{{ value }}/{{ max }}</template>
    </JtProgress>
    <JtProgress variant="circular" label="Loading" />
  </div>
</template>

<script setup lang="ts">
import { JtProgress } from '@james-tanuwidjaja/vue3-components';
</script>
