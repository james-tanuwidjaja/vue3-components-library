<template>
  <div class="doc-row">
    <JtButton color="danger" variant="outlined" @click="removeProject">Delete project</JtButton>
    <span style="font-size: 0.875rem">Result: {{ result }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, confirm } from '@james-tanuwidjaja/vue3-components';

const result = ref('\u2014');

async function removeProject(): Promise<void> {
  const ok = await confirm.danger('This deletes the project, its orders and its history.', {
    title: 'Delete acme-shop?',
    requireText: 'acme-shop',
  });
  result.value = String(ok);
}
</script>
