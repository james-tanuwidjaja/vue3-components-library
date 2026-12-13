<template>
  <JtRangeField
    v-model:open="open"
    :text="text"
    :density="density"
    :label="label"
    :placeholder="placeholder"
    :hint="hint"
    :error="errorMessage"
    :clearable="clearable"
    :required="required"
    :loading="loading"
    :disabled="disabled"
    @clear="setEnds({ start: null, end: null })"
  >
    <JtRangeCalendar
      :start="startDate"
      :end="endDate && endOfDay(endDate)"
      v-bind="limits"
      :presets="presetList"
      @select="commit"
      @preset="commit"
    />
  </JtRangeField>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { endOfDay, startOfDay } from 'date-fns';

import JtRangeCalendar from '../internal/JtRangeCalendar.vue';
import JtRangeField from '../internal/JtRangeField.vue';
import { useDefaults, useJtConfig, useRangeField } from '@/composables';
import {
  builtInPresets,
  fitPreset,
  formatDate,
  formatISODate,
  formatRange,
  parseISODate,
  toLimitDate,
} from '@/utils';
import type { RangeLimits } from '@/utils';
import type {
  JtDateRange,
  JtDensity,
  JtDisabledDate,
  JtRangePreset,
  ValidationRule,
} from '@/types';

const props = withDefaults(
  defineProps<{
    /** The range as one value: `{ start, end }` with `YYYY-MM-DD` strings, or `null`. */
    modelValue?: JtDateRange | null;
    /** The first day on its own (`v-model:start`), for data with two separate fields. */
    start?: string | null;
    /** The last day on its own (`v-model:end`). */
    end?: string | null;
    /** Display format of each day. Defaults to the plugin locale dateFormat (`DD/MM/YYYY`). */
    displayFormat?: string;
    min?: Date | string;
    max?: Date | string;
    /** Fewest days in the range, counting both ends. */
    minDays?: number;
    /** Most days in the range, counting both ends. */
    maxDays?: number;
    /** Return `true` for a day the range can't start or end on, e.g. a weekend or a holiday. */
    disabledDate?: JtDisabledDate;
    /** Show shortcuts beside the calendar: the built-in ones, or your own list. */
    presets?: boolean | JtRangePreset[];
    label?: string;
    placeholder?: string;
    hint?: string;
    /** Key of the `{ start, end }` object in the form's `initialValues`. */
    name?: string;
    /** Key of the first day in the form's `initialValues`, with `v-model:start`. */
    startName?: string;
    /** Key of the last day in the form's `initialValues`, with `v-model:end`. */
    endName?: string;
    clearable?: boolean;
    /** Rules get `{ start, end }`, or `null` while either day is missing. */
    rules?: ValidationRule<JtDateRange | null>[];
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

const emit = defineEmits<{
  'update:modelValue': [value: JtDateRange | null];
  'update:start': [value: string | null];
  'update:end': [value: string | null];
}>();

const config = useJtConfig();
const pick = useDefaults('JtDateRangePicker');
const density = computed(() => pick<JtDensity>('density', props.density, 'comfortable'));
const displayFormat = computed(() => props.displayFormat ?? config.locale.dateFormat);

const { errorMessage, onBlur, ends, setEnds } = useRangeField<string>({
  props,
  write(value, { start, end }) {
    emit('update:modelValue', value);
    emit('update:start', start);
    emit('update:end', end);
  },
});

const open = ref(false);
watch(open, (isOpen) => {
  if (!isOpen) onBlur();
});

const startDate = computed(() => parseISODate(ends.value.start));
const endDate = computed(() => parseISODate(ends.value.end));
const text = computed(() =>
  formatRange(
    formatDate(startDate.value, displayFormat.value),
    formatDate(endDate.value, displayFormat.value),
  ),
);

const limits = computed<RangeLimits>(() => {
  const min = toLimitDate(props.min);
  const max = toLimitDate(props.max);
  return {
    min: min && startOfDay(min),
    max: max && endOfDay(max),
    disabledDate: props.disabledDate,
    minDays: props.minDays,
    maxDays: props.maxDays,
  };
});

// Worked out each time the panel opens, so "Today" stays right in a page left open overnight.
const presetList = computed(() => {
  if (!open.value || !props.presets) return [];
  const list =
    props.presets === true
      ? builtInPresets()
      : props.presets.map(({ label, range }) => {
          const { start, end } = typeof range === 'function' ? range() : range;
          return {
            label,
            start: parseISODate(start) ?? new Date(NaN),
            end: endOfDay(parseISODate(end) ?? new Date(NaN)),
          };
        });
  return list.map((preset) => fitPreset(preset, limits.value));
});

function commit({ start, end }: { start: Date; end: Date }): void {
  setEnds({ start: formatISODate(start), end: formatISODate(end) });
  open.value = false;
}
</script>
