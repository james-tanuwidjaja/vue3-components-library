<template>
  <div class="doc-row">
    <JtButton color="danger" variant="tonal" :disabled="!items.length" @click="removeFirst">
      Delete first item
    </JtButton>
    <span style="font-size: 0.875rem">{{ items.join(', ') || 'Nothing left' }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, notify } from '@james-tanuwidjaja/vue3-components';

const items = ref(['Apples', 'Bread', 'Coffee', 'Dates']);

async function removeFirst(): Promise<void> {
  const [removed] = items.value.splice(0, 1);

  // Resolves when the toast closes; the reason says how.
  const { reason } = await notify(`Deleted ${removed}`, { action: 'Undo', duration: 6000 });
  if (reason === 'action') items.value.unshift(removed);
}
</script>
