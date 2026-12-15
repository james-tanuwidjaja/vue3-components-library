<template>
  <div class="doc-row">
    <!-- <JtDialogProvider /> is mounted once in this site's App.vue -->
    <JtButton variant="outlined" @click="leave">Leave page</JtButton>
    <span style="font-size: 0.875rem">Result: {{ result }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, confirm } from '@james-tanuwidjaja/vue3-components';

const result = ref('\u2014');

async function leave(): Promise<void> {
  const ok = await confirm('Your changes will be lost.', {
    title: 'Discard changes?',
    confirmText: 'Discard',
    color: 'warning',
  });
  result.value = String(ok);
}
</script>
