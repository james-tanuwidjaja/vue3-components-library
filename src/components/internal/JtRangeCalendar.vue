<template>
  <div class="jt-range" @keydown="onKeydown" @mouseleave="hovered = null">
    <div v-if="presets.length" class="jt-range__presets" role="group" aria-label="Shortcuts">
      <button
        v-for="preset in presets"
        :key="preset.label"
        type="button"
        class="jt-range__preset"
        :class="{ 'jt-range__preset--selected': isSelectedPreset(preset) }"
        :disabled="preset.disabled"
        @click="pickPreset(preset)"
      >
        {{ preset.label }}
      </button>
    </div>

    <div class="jt-range__main">
      <div ref="monthsRef" class="jt-range__months">
        <div
          v-for="(month, index) in months"
          :key="index"
          class="jt-range__month"
          role="group"
          :aria-label="month.title"
        >
          <JtMonthYearViews
            v-if="picker?.index === index"
            :month="month.date"
            :view="picker.view"
            :min="min"
            :max="max"
            :disabled-date="disabledDate"
            @pick="onPickMonth(index, $event)"
            @close="closeViews(index)"
          />

          <div v-else class="jt-calendar__header">
            <button
              v-if="index === 0"
              type="button"
              class="jt-calendar__nav"
              aria-label="Previous month"
              @click="moveView(-1)"
            >
              &lsaquo;
            </button>
            <span v-else class="jt-range__nav-space"></span>
            <JtCalendarTitle
              :month="month.date"
              aria-live="polite"
              @open="picker = { index, view: $event }"
            />
            <button
              v-if="index === months.length - 1"
              type="button"
              class="jt-calendar__nav"
              aria-label="Next month"
              @click="moveView(1)"
            >
              &rsaquo;
            </button>
            <span v-else class="jt-range__nav-space"></span>
          </div>

          <div v-if="picker?.index !== index" class="jt-range__weekdays" aria-hidden="true">
            <span v-for="weekday in weekdays" :key="weekday" class="jt-calendar__weekday">
              {{ weekday }}
            </span>
          </div>

          <div v-if="picker?.index !== index" class="jt-range__days">
            <div v-for="day in month.days" :key="day.key" class="jt-range__cell" :class="day.band">
              <button
                v-if="day.inMonth"
                type="button"
                class="jt-calendar__day"
                :class="{
                  'jt-calendar__day--today': day.isToday,
                  'jt-calendar__day--selected': day.isEdge,
                }"
                :data-date="day.key"
                :aria-label="day.name"
                :aria-pressed="day.isEdge"
                :aria-current="day.isToday ? 'date' : undefined"
                :tabindex="day.key === tabStop ? 0 : -1"
                :disabled="day.disabled"
                @click="pickDay(day.date)"
                @mouseenter="hovered = day.date"
                @focus="onDayFocus(day.date)"
              >
                {{ day.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  addDays,
  addMonths,
  differenceInCalendarMonths,
  endOfWeek,
  format,
  isSameDay,
  isSameMinute,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

import JtCalendarTitle from './JtCalendarTitle.vue';
import JtMonthYearViews from './JtMonthYearViews.vue';
import { countDays, isDayDisabled, monthDays, weekdayLabels } from '@/utils';
import type { CalendarView, FittedPreset } from '@/utils';
import type { JtDisabledDate } from '@/types';

/**
 * Two months side by side (one on phones) to pick a first and a last day, with optional shortcuts.
 * It only knows about days; the pickers turn them into their own values.
 */
const props = withDefaults(
  defineProps<{
    /** The picked range. The days are drawn; the times only tell which shortcut it matches. */
    start?: Date | null;
    end?: Date | null;
    min?: Date;
    max?: Date;
    disabledDate?: JtDisabledDate;
    /** Fewest days in the range, counting both ends. */
    minDays?: number;
    /** Most days in the range, counting both ends. */
    maxDays?: number;
    presets?: FittedPreset[];
  }>(),
  { start: null, end: null, presets: () => [] },
);

const emit = defineEmits<{
  /** Both days were picked; `start` is never after `end`. */
  select: [range: { start: Date; end: Date }];
  preset: [preset: FittedPreset];
  /** `true` between the first and the second click. */
  'update:picking': [value: boolean];
}>();

const weekdays = weekdayLabels();
const keyOf = (date: Date): string => format(date, 'yyyy-MM-dd');

// The calendar only exists while its panel is open, so there is always a window to ask.
const narrow = window.matchMedia?.('(max-width: 639.98px)');
const monthCount = ref(narrow?.matches ? 1 : 2);
const onWidthChange = (): void => {
  monthCount.value = narrow?.matches ? 1 : 2;
};

/** The first click of a range being picked; the second one completes it. */
const anchor = ref<Date | null>(null);
/** The day under the mouse or the keyboard focus, to preview the range. */
const hovered = ref<Date | null>(null);

function setAnchor(date: Date | null): void {
  anchor.value = date;
  emit('update:picking', date !== null);
}

function isDisabled(date: Date): boolean {
  if (!anchor.value) return isDayDisabled(date, props);
  // The first day stays clickable, to start over when no other day fits.
  if (isSameDay(date, anchor.value)) return false;
  return isDayDisabled(date, props) || !isLengthAllowed(anchor.value, date);
}

function isLengthAllowed(from: Date, to: Date): boolean {
  const days = countDays(from, to);
  return days >= (props.minDays ?? 1) && days <= (props.maxDays ?? Infinity);
}

/** The range to highlight: the picked one, or a preview after the first click. */
const shown = computed<{ start: Date; end: Date } | null>(() => {
  if (anchor.value) {
    const other = hovered.value && !isDisabled(hovered.value) ? hovered.value : anchor.value;
    return other < anchor.value
      ? { start: other, end: anchor.value }
      : { start: anchor.value, end: other };
  }
  const start = props.start ?? props.end;
  const end = props.end ?? props.start;
  return start && end ? { start: startOfDay(start), end: startOfDay(end) } : null;
});

function firstMonth(): Date {
  const today = new Date();
  let date = props.start ?? props.end;
  if (!date) {
    date = today;
    if (props.max && props.max < date) date = props.max;
    if (props.min && props.min > date) date = props.min;
  }
  const month = startOfMonth(date);
  // With nothing to pick in the second month, show the month before instead.
  const secondIsEmpty = props.max && props.max < addMonths(month, 1);
  return monthCount.value === 2 && secondIsEmpty ? addMonths(month, -1) : month;
}

const monthsRef = ref<HTMLElement | null>(null);
const view = ref(firstMonth());

function moveView(by: number): void {
  view.value = addMonths(view.value, by);
  picker.value = null;
}

/** The month grid or year list open in place of one month's days, from its heading. */
const picker = ref<{ index: number; view: Exclude<CalendarView, 'day'> } | null>(null);

function onPickMonth(index: number, month: Date): void {
  // The picked month takes the place of the month whose heading was clicked.
  view.value = addMonths(month, -index);
  void closeViews(index);
}

/** Back to the days, with the focus on that month's heading. */
async function closeViews(index: number): Promise<void> {
  picker.value = null;
  await nextTick();
  monthsRef.value
    ?.querySelectorAll<HTMLElement>('.jt-range__month')
    [index]?.querySelector<HTMLElement>('.jt-calendar__title-button')
    ?.focus();
}

/** Move the view as little as possible to show a day. */
function showDay(date: Date): void {
  const offset = differenceInCalendarMonths(date, view.value);
  if (offset < 0) moveView(offset);
  else if (offset >= monthCount.value) moveView(offset - monthCount.value + 1);
}

const months = computed(() =>
  Array.from({ length: monthCount.value }, (_, i) => {
    const month = addMonths(view.value, i);
    return {
      date: month,
      title: format(month, 'MMMM yyyy'),
      days: monthDays(month).map((day) => {
        const range = shown.value;
        const inRange = day.inMonth && !!range && day.date >= range.start && day.date <= range.end;
        const isStart = inRange && isSameDay(day.date, range.start);
        const isEnd = inRange && isSameDay(day.date, range.end);
        return {
          ...day,
          name: format(day.date, 'EEEE, d MMMM yyyy'),
          disabled: isDisabled(day.date),
          isEdge: isStart || isEnd,
          band: {
            'jt-range__cell--in': inRange,
            'jt-range__cell--start': isStart,
            'jt-range__cell--end': isEnd,
          },
        };
      }),
    };
  }),
);

/** The one day in the tab order; the arrow keys move between the others. */
const focused = ref<Date | null>(null);
const tabStop = computed(() => {
  const days = months.value.flatMap((m) => m.days).filter((d) => d.inMonth && !d.disabled);
  const wanted = [focused.value, anchor.value, props.start, new Date()]
    .filter((date): date is Date => !!date)
    .map(keyOf);
  return wanted.find((key) => days.some((day) => day.key === key)) ?? days[0]?.key;
});

function onDayFocus(date: Date): void {
  focused.value = date;
  hovered.value = date;
}

async function focusDay(date?: Date): Promise<void> {
  if (date) {
    showDay(date);
    focused.value = date;
  }
  await nextTick();
  monthsRef.value
    ?.querySelector<HTMLElement>('.jt-calendar__day[tabindex="0"]')
    ?.focus({ preventScroll: true });
}

function pickDay(date: Date): void {
  if (isDisabled(date)) return;
  const first = anchor.value;
  if (!first) {
    setAnchor(date);
    return;
  }
  setAnchor(null);
  // The same day again is a range of one day, unless that is too short: then it starts over.
  if (!isLengthAllowed(first, date)) return;
  emit('select', date < first ? { start: date, end: first } : { start: first, end: date });
}

function isSelectedPreset(preset: FittedPreset): boolean {
  return (
    !anchor.value &&
    !preset.disabled &&
    !!props.start &&
    !!props.end &&
    isSameMinute(props.start, preset.start) &&
    isSameMinute(props.end, preset.end)
  );
}

function pickPreset(preset: FittedPreset): void {
  setAnchor(null);
  showDay(preset.start);
  emit('preset', preset);
}

/** The closest day that can be picked from `target` on, going `step` days at a time. */
function findEnabled(target: Date, step: number): Date | null {
  for (let i = 0; i <= 366; i++) {
    const date = addDays(target, i * step);
    if (!isDisabled(date)) return date;
  }
  return null;
}

function onKeydown(event: KeyboardEvent): void {
  if (!(event.target as HTMLElement).dataset.date || !focused.value) return;
  const from = focused.value;

  const moves: Record<string, () => Date | null> = {
    ArrowLeft: () => findEnabled(addDays(from, -1), -1),
    ArrowRight: () => findEnabled(addDays(from, 1), 1),
    ArrowUp: () => findEnabled(addDays(from, -7), -7),
    ArrowDown: () => findEnabled(addDays(from, 7), 7),
    PageUp: () => findEnabled(addMonths(from, -1), -1),
    PageDown: () => findEnabled(addMonths(from, 1), 1),
    Home: () => findEnabled(startOfWeek(from), 1),
    End: () => findEnabled(startOfDay(endOfWeek(from)), -1),
  };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  const next = move();
  if (next) void focusDay(next);
}

onMounted(() => {
  narrow?.addEventListener('change', onWidthChange);
  void focusDay();
});
onBeforeUnmount(() => narrow?.removeEventListener('change', onWidthChange));
</script>
