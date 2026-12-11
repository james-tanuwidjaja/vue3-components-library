<template>
  <div class="doc-row">
    <JtButton color="danger" @click="remove">Delete order</JtButton>
    <JtSwitch v-model="failFirst" label="Fail the first try" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtSwitch, confirm, notify } from '@james-tanuwidjaja/vue3-components';

const failFirst = ref(true);

function deleteOrder(fail: boolean): Promise<void> {
  return new Promise((resolve, reject) =>
    setTimeout(
      () => (fail ? reject(new Error('The server is busy. Try again.')) : resolve()),
      1200,
    ),
  );
}

async function remove(): Promise<void> {
  let attempts = 0;

  // The dialog keeps a spinner until deleteOrder() settles. If it fails, the error shows in
  // the dialog and the user can try again or cancel.
  const deleted = await confirm.danger('Order #1042 and its invoices will be deleted.', {
    title: 'Delete order #1042?',
    onConfirm: () => deleteOrder(failFirst.value && ++attempts === 1),
  });
  if (deleted) notify.success('Order #1042 deleted');
}
</script>
