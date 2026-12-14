<template>
  <div class="doc-stack">
    <div class="doc-row">
      <JtSpinner size="sm" />
      <JtSpinner />
      <JtSpinner size="lg" />
      <JtSpinner :size="56" />
    </div>
    <div class="doc-row">
      <JtSpinner color="primary" />
      <JtSpinner color="success" />
      <JtSpinner color="danger" />
      <JtSpinner color="warning" />
      <JtSpinner color="info" />
      <span style="color: var(--color-jt-muted)"><JtSpinner /></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { JtSpinner } from '@james-tanuwidjaja/vue3-components';
</script>
