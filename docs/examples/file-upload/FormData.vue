<template>
  <form class="doc-stack" @submit.prevent="submit">
    <JtFileUpload v-model="files" label="Receipt" accept="image/*,.pdf" />
    <JtButton type="submit" :disabled="!files.length">Send</JtButton>
    <p v-if="sent" style="font-size: 0.8125rem; color: var(--color-jt-muted)">{{ sent }}</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtFileUpload } from '@james-tanuwidjaja/vue3-components';
import type { JtFileItem } from '@james-tanuwidjaja/vue3-components';

// Without an upload function the files stay `pending`: you send them with the form.
const files = ref<JtFileItem[]>([]);
const sent = ref('');

function submit() {
  const body = new FormData();
  body.append('amount', '42.00');
  for (const item of files.value) if (item.file) body.append('receipt', item.file);
  // await fetch('/api/expenses', { method: 'POST', body });
  sent.value = `Would send ${files.value.map((f) => f.name).join(', ')} with the form.`;
}
</script>
