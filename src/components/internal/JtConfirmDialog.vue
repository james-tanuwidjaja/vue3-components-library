<template>
  <JtDialog
    class="jt-confirm"
    :class="`jt-confirm--${color}`"
    :width="width"
    :hide-close="busy"
    role="alertdialog"
    :aria-labelledby="titleId"
    :aria-describedby="messageId"
  >
    <template #title>
      <span :id="titleId" class="jt-confirm__title">
        <JtStatusIcon v-if="icon" :color="color" class="jt-confirm__icon" />
        {{ title }}
      </span>
    </template>

    <p :id="messageId" class="jt-confirm__message">{{ message }}</p>

    <div
      v-if="requireText"
      ref="requireBox"
      class="jt-confirm__require"
      @keydown.enter="onConfirmClick"
    >
      <JtTextField v-model="typed" :label="fieldLabel" :disabled="busy" />
    </div>

    <p v-if="error" class="jt-confirm__error" role="alert">{{ error }}</p>

    <template #footer>
      <JtButton
        ref="cancelButton"
        variant="tonal"
        color="secondary"
        class="jt-confirm__cancel"
        :disabled="busy"
        @click="close(false)"
      >
        {{ cancelText }}
      </JtButton>
      <JtButton
        ref="confirmButton"
        :color="color"
        class="jt-confirm__confirm"
        :loading="busy"
        :disabled="!canConfirm"
        @click="onConfirmClick"
      >
        {{ confirmText }}
      </JtButton>
    </template>
  </JtDialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId } from 'vue';

import JtButton from '../JtButton/JtButton.vue';
import JtDialog from '../JtDialog/JtDialog.vue';
import JtTextField from '../JtTextField/JtTextField.vue';
import JtStatusIcon from './JtStatusIcon.vue';
import { setDialogPersistent, useDialog } from '@/composables/dialog.composable';
import type { JtButtonColor } from '@/types';

/** The dialog `confirm()` opens. Props are the resolved `JtConfirmOptions` plus the message. */
const props = defineProps<{
  message: string;
  title: string;
  confirmText: string;
  cancelText: string;
  color: JtButtonColor;
  icon: boolean;
  autofocus: 'confirm' | 'cancel';
  persistent: boolean;
  onConfirm?: () => unknown;
  requireText?: string;
  requireLabel?: string;
  width?: string;
}>();

const dialog = useDialog<boolean>();
const titleId = useId();
const messageId = useId();

const requireBox = ref<HTMLElement | null>(null);
const cancelButton = ref<InstanceType<typeof JtButton> | null>(null);
const confirmButton = ref<InstanceType<typeof JtButton> | null>(null);
const typed = ref('');
const busy = ref(false);
const error = ref('');

const fieldLabel = computed(() => props.requireLabel ?? `Type "${props.requireText}" to confirm`);

const canConfirm = computed(
  () => !busy.value && (!props.requireText || typed.value.trim() === props.requireText),
);

function close(value: boolean): void {
  if (!busy.value) dialog.close(value);
}

function messageOf(reason: unknown): string {
  if (reason instanceof Error && reason.message) return reason.message;
  if (typeof reason === 'string' && reason) return reason;
  return 'Something went wrong. Please try again.';
}

async function onConfirmClick(): Promise<void> {
  if (!canConfirm.value) return;
  if (!props.onConfirm) {
    dialog.close(true);
    return;
  }

  busy.value = true;
  error.value = '';
  setDialogPersistent(dialog.id, true);
  try {
    await props.onConfirm();
    busy.value = false;
    dialog.close(true);
  } catch (reason) {
    busy.value = false;
    setDialogPersistent(dialog.id, props.persistent);
    error.value = messageOf(reason);
  }
}

onMounted(async () => {
  await nextTick();
  const button = props.autofocus === 'cancel' ? cancelButton.value : confirmButton.value;
  const target = props.requireText
    ? requireBox.value?.querySelector('input')
    : (button?.$el as HTMLElement | undefined);
  target?.focus();
});
</script>
