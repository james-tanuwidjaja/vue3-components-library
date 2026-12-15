<template>
  <div class="doc-stack" style="max-width: 28rem">
    <div class="doc-row">
      <JtButton variant="outlined" @click="reload">Reload customers</JtButton>
    </div>
    <div
      style="
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 8rem;
        border: 1px solid var(--color-jt-border);
        border-radius: var(--radius-jt);
      "
    >
      <JtSpinner v-if="loading" size="lg" color="primary" label="Loading customers" />
      <span v-else>42 customers</span>
    </div>
    <p class="doc-row" style="gap: 0.5rem; margin: 0; color: var(--color-jt-muted)">
      <JtSpinner size="sm" label="" />
      Saving draft&hellip;
    </p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { JtButton, JtSpinner } from '@james-tanuwidjaja/vue3-components';

const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

// Stands in for a request that takes a second and a half.
function reload(): void {
  loading.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (loading.value = false), 1500);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>
