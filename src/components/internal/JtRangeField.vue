<template>
  <JtFieldShell :label="label" :required="required" :error="error" :hint="hint" :loading="loading">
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
          :aria-label="label || placeholder || 'Date range'"
          :aria-invalid="!!error || undefined"
          :aria-required="required || undefined"
          :aria-disabled="disabled || undefined"
          :tabindex="disabled ? -1 : 0"
          @click="toggle"
          @keydown.enter.self.prevent="toggle"
          @keydown.space.self.prevent="toggle"
          @keydown.down.self.prevent="!open && toggle()"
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
import { computed, ref, watch } from 'vue';

import JtFieldShell from './JtFieldShell.vue';
import JtPopover from './JtPopover.vue';
import type { JtDensity } from '@/types';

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

const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);

function toggle(): void {
  if (!props.disabled) emit('update:open', !props.open);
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
