<template>
  <div class="doc-row">
    <JtButton @click="confirmDelete">Delete item</JtButton>
    <span style="font-size: 0.875rem">Result: {{ result }}</span>
    <!-- <JtDialogProvider /> is mounted once near the app root (this site's App.vue) -->
  </div>
</template>

<script setup lang="ts">
import { defineComponent, h, ref } from 'vue';

import { JtButton, JtDialog, openDialog, useDialog } from '@james-tanuwidjaja/vue3-components';

const result = ref('\u2014');

const ConfirmDialog = defineComponent({
  props: { message: { type: String, default: 'Are you sure?' } },
  setup(props) {
    const { close } = useDialog<boolean>();
    return () =>
      h(
        JtDialog,
        { title: 'Please confirm' },
        {
          default: () => props.message,
          footer: () => [
            h(
              JtButton,
              { variant: 'tonal', color: 'secondary', onClick: () => close(false) },
              () => 'Cancel',
            ),
            h(JtButton, { color: 'danger', onClick: () => close(true) }, () => 'Delete'),
          ],
        },
      );
  },
});

async function confirmDelete(): Promise<void> {
  const ok = await openDialog<boolean>(ConfirmDialog, { message: 'Delete this item permanently?' });
  result.value = ok ? 'confirmed \u2705' : 'cancelled \u274c';
}
</script>
