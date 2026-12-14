<template>
  <div class="doc-stack" style="max-width: 28rem">
    <JtProgress :value="40" label="Profile completion" />
    <JtProgress :value="72" show-value label="Storage used" />
    <JtProgress :value="90" color="danger" size="lg" show-value label="Quota used" />
    <JtProgress :value="100" color="success" size="sm" label="Import finished" />
    <JtProgress label="Loading report" />
  </div>
</template>

<script setup lang="ts">
import { JtProgress } from '@james-tanuwidjaja/vue3-components';
</script>
