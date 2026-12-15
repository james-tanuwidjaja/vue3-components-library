<template>
  <div class="doc-row">
    <JtButton @click="saveWithPromise">notify.promise()</JtButton>
    <JtButton variant="outlined" @click="saveWithHandle">handle.update()</JtButton>
    <JtSwitch v-model="fail" label="Make saving fail" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtSwitch, notify } from '@james-tanuwidjaja/vue3-components';

const fail = ref(false);

function save(): Promise<number> {
  return new Promise((resolve, reject) =>
    setTimeout(() => (fail.value ? reject(new Error('timeout')) : resolve(3)), 1500),
  );
}

async function saveWithPromise(): Promise<void> {
  try {
    await notify.promise(save, {
      loading: 'Saving\u2026',
      success: (rows) => `Saved ${rows} rows`,
      error: (error) => `Couldn't save: ${(error as Error).message}`,
    });
  } catch {
    // The toast already told the user.
  }
}

async function saveWithHandle(): Promise<void> {
  const toast = notify('Saving\u2026', { loading: true, duration: 0 });
  try {
    await save();
    toast.update({ message: 'Saved', color: 'success', loading: false, duration: 3000 });
  } catch {
    toast.update({ message: "Couldn't save", color: 'danger', loading: false, action: 'Retry' });
    if ((await toast).reason === 'action') saveWithHandle();
  }
}
</script>
