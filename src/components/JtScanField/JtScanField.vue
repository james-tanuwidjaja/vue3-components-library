<template>
  <JtFieldShell
    :label="label"
    :for-id="inputId"
    :error="errorMessages"
    :hint="hint"
    :loading="loading"
  >
    <div class="jt-field__control jt-scan-field" :class="controlClasses">
      <slot name="prepend">
        <svg
          class="jt-scan-field__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path
            d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"
          />
          <path d="M7 8v8M10 8v8M13 8v8M16 8v8" />
        </svg>
      </slot>
      <input
        :id="inputId"
        ref="inputEl"
        v-model="text"
        class="jt-field__input"
        type="text"
        inputmode="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="done"
        :name="name"
        :placeholder="placeholder"
        :disabled="disabled"
        @keydown.enter="onEnter"
      />
      <slot name="append" />
    </div>
  </JtFieldShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue';

import JtFieldShell from '../internal/JtFieldShell.vue';
import { useDefaults } from '@/composables';
import type { JtDensity } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Field label. */
    label?: string;
    /** Placeholder text, e.g. "Scan a barcode". */
    placeholder?: string;
    /** Helper text shown beneath the field when there is no error. */
    hint?: string;
    /** Field name. */
    name?: string;
    /**
     * Milliseconds in which the same code again counts as a repeated scan: it emits `duplicate`
     * instead of `scan`. `0` lets every scan through. Defaults to `1000`.
     */
    repeatDelay?: number;
    /** Codes shorter than this (after trimming) are ignored. Defaults to `1`. */
    minLength?: number;
    /** Focus the field when it mounts, so the first scan lands in it. */
    autofocus?: boolean;
    /** Error message shown under the field, e.g. "Unknown product" after a failed lookup. */
    errorMessages?: string;
    /** Show a skeleton placeholder instead of the field. */
    loading?: boolean;
    /** Disable the field. */
    disabled?: boolean;
    /** Vertical density. */
    density?: JtDensity;
  }>(),
  {
    repeatDelay: undefined,
    minLength: 1,
    autofocus: false,
    density: undefined,
  },
);

const emit = defineEmits<{
  /** A code was scanned (or typed) and Enter pressed. The field is already cleared. */
  scan: [code: string];
  /** The same code came again within `repeat-delay` and was ignored. */
  duplicate: [code: string];
}>();

const inputId = useId();
const inputEl = ref<HTMLInputElement>();
const text = ref('');

const pick = useDefaults('JtScanField');
const density = computed(() => pick<JtDensity>('density', props.density, 'comfortable'));
const repeatDelay = computed(() => pick<number>('repeatDelay', props.repeatDelay, 1000));

let lastCode: string | null = null;
let lastAt = 0;

function onEnter(event: KeyboardEvent): void {
  // A scanner's Enter must not submit the form around the field.
  event.preventDefault();
  if (event.isComposing) return;
  const code = text.value.trim();
  text.value = '';
  if (code.length < Math.max(1, props.minLength)) return;
  const now = Date.now();
  if (code === lastCode && repeatDelay.value > 0 && now - lastAt < repeatDelay.value) {
    lastAt = now;
    emit('duplicate', code);
    return;
  }
  lastCode = code;
  lastAt = now;
  emit('scan', code);
}

function focus(): void {
  inputEl.value?.focus();
}

/** Forget the last code, so scanning it again counts as a new scan. */
function reset(): void {
  lastCode = null;
  lastAt = 0;
  text.value = '';
}

onMounted(() => {
  if (props.autofocus) focus();
});

defineExpose({ focus, reset });

const controlClasses = computed(() => [
  `jt-field__control--${density.value}`,
  {
    'jt-field__control--error': Boolean(props.errorMessages),
    'jt-field__control--disabled': props.disabled,
  },
]);
</script>
