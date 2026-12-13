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
      :start="draft?.start"
      :end="draft?.end"
      v-bind="limits"
      :presets="presetList"
      @select="onSelectDays"
      @preset="onPreset"
      @update:picking="picking = $event"
    >
      <template #footer>
        <div class="jt-range__times">
          <div v-for="side in sides" :key="side.key" class="jt-range__time">
            <span class="jt-range__time-label">
              {{ side.label }}
              <span class="jt-range__time-day">{{ side.day }}</span>
            </span>
            <JtTimeInput
              :model-value="times[side.key]"
              :format="timeFormat"
              :min="side.limits.min"
              :max="side.limits.max"
              :minute-step="minuteStep"
              :aria-label="`${side.label} time`"
              density="compact"
              @update:model-value="onTime(side.key, $event)"
            />
          </div>
        </div>
        <div class="jt-calendar__footer">
          <JtButton size="sm" variant="text" @click="open = false">Cancel</JtButton>
          <JtButton size="sm" :disabled="!draft || picking" @click="confirm">OK</JtButton>
        </div>
      </template>
    </JtRangeCalendar>
  </JtRangeField>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { addMinutes, endOfDay, isSameDay, isSameMinute, startOfMinute } from 'date-fns';

import JtRangeCalendar from '../internal/JtRangeCalendar.vue';
import JtRangeField from '../internal/JtRangeField.vue';
import JtTimeInput from '../internal/JtTimeInput.vue';
import JtButton from '../JtButton/JtButton.vue';
import { useDefaults, useJtConfig, useRangeField } from '@/composables';
import {
  builtInPresets,
  fitPreset,
  formatDate,
  formatRange,
  isHour12,
  nearestTime,
  timeToMinutes,
  toLimitDate,
} from '@/utils';
import type { RangeLimits, TimeLimits } from '@/utils';
import type {
  JtDateTimeRange,
  JtDensity,
  JtDisabledDate,
  JtRangePreset,
  ValidationRule,
} from '@/types';

const props = withDefaults(
  defineProps<{
    /** The range as one value: `{ start, end }` with `Date`s, or `null`. */
    modelValue?: JtDateTimeRange | null;
    /** The start on its own (`v-model:start`), for data with two separate fields. */
    start?: Date | null;
    /** The end on its own (`v-model:end`). */
    end?: Date | null;
    /**
     * Display format of each end. Defaults to the plugin locale dateTimeFormat
     * (`DD/MM/YYYY HH:mm`). With AM/PM (`hh:mm a`), the time fields use a 12-hour clock too.
     */
    displayFormat?: string;
    /** Earliest moment; a `YYYY-MM-DD` string allows that whole day. */
    min?: Date | string;
    /** Latest moment; a `YYYY-MM-DD` string allows that whole day. */
    max?: Date | string;
    /** Minutes between the times offered; a typed time is rounded to it. Defaults to `1`. */
    minuteStep?: number;
    /** Return `true` for a day the range can't start or end on, e.g. a weekend or a holiday. */
    disabledDate?: JtDisabledDate;
    /** Show shortcuts beside the calendar: the built-in ones, or your own list. */
    presets?: boolean | JtRangePreset<JtDateTimeRange>[];
    label?: string;
    placeholder?: string;
    hint?: string;
    /** Key of the `{ start, end }` object in the form's `initialValues`. */
    name?: string;
    /** Key of the start in the form's `initialValues`, with `v-model:start`. */
    startName?: string;
    /** Key of the end in the form's `initialValues`, with `v-model:end`. */
    endName?: string;
    clearable?: boolean;
    /** Rules get `{ start, end }`, or `null` while either end is missing. */
    rules?: ValidationRule<JtDateTimeRange | null>[];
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
  'update:modelValue': [value: JtDateTimeRange | null];
  'update:start': [value: Date | null];
  'update:end': [value: Date | null];
}>();

type Side = 'start' | 'end';
const DAY_START = '00:00';
const DAY_END = '23:59';

const config = useJtConfig();
const pick = useDefaults('JtDateTimeRangePicker');
const density = computed(() => pick<JtDensity>('density', props.density, 'comfortable'));
const displayFormat = computed(() => props.displayFormat ?? config.locale.dateTimeFormat);

/** The time fields follow the clock of the display format, or the app's when it shows no time. */
const timeFormat = computed(() => {
  const own = config.locale.timeFormat;
  if (!/[hH]/.test(displayFormat.value)) return own;
  const hour12 = isHour12(displayFormat.value);
  if (hour12 === isHour12(own)) return own;
  return hour12 ? 'hh:mm a' : 'HH:mm';
});

const { errorMessage, onBlur, ends, setEnds } = useRangeField<Date>({
  props,
  write(value, { start, end }) {
    emit('update:modelValue', value);
    emit('update:start', start);
    emit('update:end', end);
  },
});

const text = computed(() =>
  formatRange(
    formatDate(ends.value.start, displayFormat.value),
    formatDate(ends.value.end, displayFormat.value),
  ),
);

const limits = computed<RangeLimits>(() => {
  const max = toLimitDate(props.max);
  return {
    min: toLimitDate(props.min),
    max: max && typeof props.max === 'string' ? endOfDay(max) : max,
    disabledDate: props.disabledDate,
  };
});

const open = ref(false);
/** Between the first and the second click in the calendar, when OK has nothing to confirm yet. */
const picking = ref(false);

// The range being edited in the panel; OK writes it to the bound value.
const draftDays = ref<{ start: Date; end: Date } | null>(null);
const times = reactive<Record<Side, string>>({ start: DAY_START, end: DAY_END });

const timeOf = (date: Date): string => formatDate(date, 'HH:mm');

/** The times allowed on a side's day: within `min` and `max`, and no end before the start. */
function limitsOf(side: Side): TimeLimits {
  const days = draftDays.value;
  if (!days) return {};

  const day = days[side];
  const { min, max } = limits.value;
  // A minimum of 10:30:20 makes 10:31 the first whole minute.
  const firstMinute = min && (+min % 60_000 ? addMinutes(startOfMinute(min), 1) : min);
  const result: TimeLimits = {
    min: firstMinute && isSameDay(day, firstMinute) ? timeOf(firstMinute) : undefined,
    max: max && isSameDay(day, max) ? timeOf(max) : undefined,
  };
  if (side === 'end' && isSameDay(days.start, days.end)) {
    if ((timeToMinutes(result.min) ?? 0) < timeToMinutes(times.start)!) result.min = times.start;
  }
  return result;
}

const sides = computed(() =>
  (['start', 'end'] as const).map((key) => ({
    key,
    label: key === 'start' ? 'Start' : 'End',
    day: draftDays.value ? formatDate(draftDays.value[key], config.locale.dateFormat) : '',
    limits: limitsOf(key),
  })),
);

/** Move both times into what their days allow. The start goes first: the end depends on it. */
function fitTimes(): void {
  times.start = nearestTime(times.start, limitsOf('start'));
  times.end = nearestTime(times.end, limitsOf('end'));
}

function setDraft(start: Date, end: Date): void {
  draftDays.value = { start, end };
  times.start = timeOf(start);
  times.end = timeOf(end);
}

function onSelectDays(days: { start: Date; end: Date }): void {
  draftDays.value = days;
  fitTimes();
}

function onPreset({ start, end }: { start: Date; end: Date }): void {
  setDraft(start, end);
  fitTimes();
}

function onTime(side: Side, time: string | null): void {
  times[side] = time ?? (side === 'start' ? DAY_START : DAY_END);
  fitTimes();
}

watch(open, (isOpen) => {
  if (!isOpen) {
    onBlur();
    return;
  }
  picking.value = false;
  draftDays.value = null;
  times.start = DAY_START;
  times.end = DAY_END;
  const { start, end } = ends.value;
  if (start && end) setDraft(start, end);
});

// Worked out each time the panel opens, so "Today" stays right in a page left open overnight.
const presetList = computed(() => {
  if (!open.value || !props.presets) return [];
  const list =
    props.presets === true
      ? builtInPresets()
      : props.presets.map(({ label, range }) => ({
          label,
          ...(typeof range === 'function' ? range() : range),
        }));
  return list.map((preset) => fitPreset(preset, limits.value));
});

/** A draft day and time as a `Date`; the bound one when its minute didn't change. */
function toDate(side: Side): Date {
  const date = new Date(draftDays.value![side]);
  const minutes = timeToMinutes(times[side])!;
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  const bound = ends.value[side];
  return bound && isSameMinute(bound, date) ? bound : date;
}

const draft = computed(() =>
  draftDays.value ? { start: toDate('start'), end: toDate('end') } : null,
);

function confirm(): void {
  if (!draft.value || picking.value) return;
  setEnds(draft.value);
  open.value = false;
}
</script>
