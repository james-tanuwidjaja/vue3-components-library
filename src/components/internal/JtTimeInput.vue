<template>
  <JtPopover v-model:open="open" placement="bottom-start" :match-width="false">
    <template #reference>
      <div class="jt-field__control" :class="controlClasses">
        <input
          :id="id"
          ref="inputRef"
          v-model="text"
          class="jt-field__input"
          type="text"
          autocomplete="off"
          :inputmode="hour12 ? 'text' : 'numeric'"
          :name="name"
          :placeholder="placeholder"
          :disabled="disabled"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          :aria-describedby="ariaDescribedby"
          :aria-expanded="open"
          :aria-invalid="error || undefined"
          aria-haspopup="dialog"
          @click="openPanel"
          @blur="onInputBlur"
          @keydown="onInputKeydown"
        />

        <button
          v-if="clearable && modelValue && !disabled"
          type="button"
          class="jt-calendar__nav"
          aria-label="Clear"
          @click="emit('update:modelValue', null)"
        >
          &times;
        </button>

        <button
          type="button"
          class="jt-time__toggle"
          tabindex="-1"
          aria-label="Choose a time"
          :disabled="disabled"
          @click="open ? closePanel() : openPanel()"
        >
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
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </button>
      </div>
    </template>

    <div ref="panelRef" role="dialog" aria-label="Choose a time" @keydown="onPanelKeydown">
      <JtTimeColumns
        ref="columnsRef"
        :model-value="modelValue"
        :min="min"
        :max="max"
        :minute-step="minuteStep"
        :hour12="hour12"
        @update:model-value="emit('update:modelValue', $event)"
      />
    </div>
  </JtPopover>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';

import JtPopover from './JtPopover.vue';
import JtTimeColumns from './JtTimeColumns.vue';
import { formatTime, isHour12, nearestTime, parseTime } from '@/utils';
import type { JtDensity } from '@/types';

/**
 * The text box and columns of a time field, without a label or validation, so the date-time range
 * picker can use it inside its panel.
 */
const props = withDefaults(
  defineProps<{
    /** Selected time, `HH:mm`. */
    modelValue?: string | null;
    /** Display format, e.g. `HH:mm` or `hh:mm a`. */
    format: string;
    min?: string;
    max?: string;
    minuteStep?: number;
    clearable?: boolean;
    disabled?: boolean;
    error?: boolean;
    density?: JtDensity;
    id?: string;
    name?: string;
    placeholder?: string;
    ariaLabel?: string;
    ariaLabelledby?: string;
    ariaDescribedby?: string;
  }>(),
  { modelValue: null, density: 'comfortable' },
);

const emit = defineEmits<{
  'update:modelValue': [value: string | null];
  /** The user left the field: focus moved away, or the panel closed. */
  leave: [];
}>();

const open = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const columnsRef = ref<InstanceType<typeof JtTimeColumns> | null>(null);

const hour12 = computed(() => isHour12(props.format));
const displayText = computed(() => formatTime(props.modelValue, props.format));

const text = ref(displayText.value);
watch(displayText, (value) => {
  text.value = value;
});

/** Turn the typed text into a value; text that isn't a time goes back to the last value. */
async function commitText(): Promise<void> {
  const typed = text.value.trim();
  if (typed !== displayText.value) {
    const time = parseTime(typed);
    if (typed === '') {
      emit('update:modelValue', null);
    } else if (time) {
      emit(
        'update:modelValue',
        nearestTime(time, { min: props.min, max: props.max, step: props.minuteStep }),
      );
    }
  }
  await nextTick();
  text.value = displayText.value;
}

function openPanel(): void {
  if (!props.disabled) open.value = true;
}

function closePanel(): void {
  // Keep keyboard users where they were instead of dropping focus with the panel.
  if (panelRef.value?.contains(document.activeElement)) inputRef.value?.focus();
  open.value = false;
}

function onInputBlur(event: FocusEvent): void {
  void commitText();
  const next = event.relatedTarget as Node | null;
  if (!open.value) emit('leave');
  else if (next && !panelRef.value?.contains(next)) open.value = false;
}

async function onInputKeydown(event: KeyboardEvent): Promise<void> {
  if (event.key === 'Enter') {
    // Enter sets the time; with nothing new typed it still submits the form.
    if (open.value || text.value !== displayText.value) event.preventDefault();
    void commitText();
    open.value = false;
  } else if (event.key === 'Escape' && open.value) {
    // preventDefault() marks the key as used, so an enclosing dialog or drawer stays open;
    // stopPropagation() keeps a range picker's panel, which holds this field, open too.
    event.preventDefault();
    event.stopPropagation();
    open.value = false;
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    openPanel();
    await nextTick();
    columnsRef.value?.focus();
  }
}

function onPanelKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' && event.key !== 'Enter') return;
  event.preventDefault();
  event.stopPropagation();
  closePanel();
}

watch(open, (isOpen) => {
  if (!isOpen) emit('leave');
});

const controlClasses = computed(() => [
  `jt-field__control--${props.density}`,
  {
    'jt-field__control--error': props.error,
    'jt-field__control--disabled': props.disabled,
  },
]);
</script>
