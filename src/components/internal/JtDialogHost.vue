<template>
  <component :is="entry.component" v-bind="entry.props" />
</template>

<script setup lang="ts">
import { provide } from 'vue';

import { JT_DIALOG_KEY, JT_LAYER_KEY } from '@/constants';
import { closeDialog } from '@/composables';
import type { JtDialogEntry } from '@/types';

const props = defineProps<{
  entry: JtDialogEntry;
  /** z-index of this dialog's overlay; popovers and tooltips inside it open above it. */
  zIndex: number;
}>();

// Provide this dialog's context so the rendered component can resolve via useDialog().
provide(JT_DIALOG_KEY, {
  id: props.entry.id,
  close: (value?: unknown) => closeDialog(props.entry.id, value),
});
provide(JT_LAYER_KEY, () => props.zIndex);
</script>
