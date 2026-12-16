<template>
  <JtFieldShell
    v-bind="rootAttrs()"
    :label="label"
    :required="required"
    :for-id="inputId"
    :label-id="labelId"
    :error="errorMessage"
    :hint="hint"
    :loading="loading"
  >
    <JtTimeInput
      :id="inputId"
      v-bind="controlAria()"
      :model-value="modelValue"
      :format="displayFormat"
      :min="min"
      :max="max"
      :minute-step="minuteStep"
      :clearable="clearable"
      :disabled="disabled"
      :error="hasError"
      :density="density"
      :name="name"
      :placeholder="placeholder"
      @update:model-value="emit('update:modelValue', $event)"
      @leave="onBlur"
    />
  </JtFieldShell>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import JtFieldShell from '../internal/JtFieldShell.vue';
import JtTimeInput from '../internal/JtTimeInput.vue';
import { useControlAria, useDefaults, useField, useJtConfig } from '@/composables';
import type { JtDensity, ValidationRule } from '@/types';

// aria-label and friends go to the control, not the wrapper (see useControlAria).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Bound value: a 24-hour `HH:mm` string (or `null`), whatever the display format. */
    modelValue?: string | null;
    /**
     * Display format, e.g. `hh:mm a` for a 12-hour clock with AM/PM. Defaults to the plugin
     * locale timeFormat (`HH:mm`).
     */
    displayFormat?: string;
    /** Earliest time, `HH:mm`. */
    min?: string;
    /** Latest time, `HH:mm`. */
    max?: string;
    /** Minutes between the times offered; a typed time is rounded to it. Defaults to `1`. */
    minuteStep?: number;
    label?: string;
    placeholder?: string;
    hint?: string;
    name?: string;
    clearable?: boolean;
    rules?: ValidationRule<string | null>[];
    errorMessages?: string;
    required?: boolean;
    loading?: boolean;
    disabled?: boolean;
    density?: JtDensity;
  }>(),
  {
    modelValue: null,
    density: undefined,
  },
);

const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>();

const inputId = useId();
const labelId = `${inputId}-label`;
const { rootAttrs, controlAria } = useControlAria();
const config = useJtConfig();
const pick = useDefaults('JtTimePicker');
const density = computed(() => pick<JtDensity>('density', props.density, 'comfortable'));
const displayFormat = computed(() => props.displayFormat ?? config.locale.timeFormat);

const { errorMessage, hasError, onBlur } = useField<string | null>({
  getValue: () => props.modelValue ?? null,
  setValue: (value) => emit('update:modelValue', value),
  rules: () => props.rules,
  name: () => props.name,
  errorMessage: () => props.errorMessages,
});
</script>
