<template>
  <JtFieldShell
    v-bind="rootAttrs()"
    :label="label"
    :label-id="labelId"
    :required="required"
    :error="error"
    :hint="hint"
    :loading="loading"
  >
    <JtPopover
      :open="open"
      placement="bottom-start"
      :match-width="false"
      @update:open="emit('update:open', $event)"
    >
      <template #reference>
        <div
          ref="triggerRef"
          class="jt-field__control jt-field__control--clickable"
          :class="controlClasses"
          role="combobox"
          aria-haspopup="dialog"
          :aria-expanded="open"
          v-bind="triggerAria()"
          :aria-invalid="!!error || undefined"
          :aria-required="required || undefined"
          :aria-disabled="disabled || undefined"
          :tabindex="disabled ? -1 : 0"
          @click="toggle"
          @keydown.enter.self.prevent="toggle"
          @keydown.space.self.prevent="toggle"
          @keydown.down.self.prevent="!open && toggle()"
          @keydown.esc.self="onEscape"
        >
          <span class="jt-field__trigger-value" :class="{ 'jt-field__placeholder': !text }">
            {{ text || placeholder }}
          </span>

          <button
            v-if="clearable && text && !disabled"
            type="button"
            class="jt-calendar__nav"
            aria-label="Clear"
            @click.stop="emit('clear')"
          >
            &times;
          </button>

          <svg
            class="jt-field__chevron"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </div>
      </template>

      <div
        ref="panelRef"
        role="dialog"
        :aria-label="label || 'Choose a date range'"
        @keydown.esc.stop.prevent="emit('update:open', false)"
      >
        <slot />
      </div>
    </JtPopover>
  </JtFieldShell>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';

import JtFieldShell from './JtFieldShell.vue';
import JtPopover from './JtPopover.vue';
import { useControlAria } from '@/composables';
import type { JtDensity } from '@/types';

// aria-label and friends go to the combobox, not the wrapper (see useControlAria).
defineOptions({ inheritAttrs: false });

/** The label, text box and panel shared by the range pickers; the calendar goes in the slot. */
const props = defineProps<{
  open: boolean;
  /** The formatted range; empty shows the placeholder. */
  text: string;
  density: JtDensity;
  label?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  clearable?: boolean;
  required?: boolean;
  loading?: boolean;
  disabled?: boolean;
}>();

const emit = defineEmits<{ 'update:open': [value: boolean]; clear: [] }>();

const labelId = `${useId()}-label`;
const { rootAttrs, controlAria } = useControlAria();

/** Named by the visible label or a passed aria-label; else by the placeholder. */
function triggerAria(): Record<string, string | undefined> {
  const aria = controlAria(props.label ? labelId : undefined);
  if (!aria['aria-label'] && !aria['aria-labelledby']) {
    aria['aria-label'] = props.placeholder || 'Date range';
  }
  return { ...aria };
}

const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);

function toggle(): void {
  if (!props.disabled) emit('update:open', !props.open);
}

// Esc on the field closes an open panel and marks the key as used, so an enclosing dialog or
// drawer stays open.
function onEscape(event: KeyboardEvent): void {
  if (!props.open || event.defaultPrevented) return;
  event.preventDefault();
  emit('update:open', false);
}

watch(
  () => props.open,
  (isOpen) => {
    // Runs before the panel is removed: give its focus back instead of dropping it.
    if (!isOpen && panelRef.value?.contains(document.activeElement)) triggerRef.value?.focus();
  },
);

const controlClasses = computed(() => [
  `jt-field__control--${props.density}`,
  {
    'jt-field__control--error': !!props.error,
    'jt-field__control--disabled': props.disabled,
  },
]);
</script>
