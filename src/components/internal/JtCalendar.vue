<template>
  <div ref="rootRef" class="jt-calendar">
    <JtMonthYearViews
      v-if="view !== 'day'"
      :month="viewDate"
      :view="view"
      :min="min"
      :max="max"
      :disabled-date="disabledDate"
      @pick="onPickMonth"
      @close="closeViews"
    />

    <div v-else class="jt-calendar__header">
      <button type="button" class="jt-calendar__nav" aria-label="Previous month" @click="prevMonth">
        &lsaquo;
      </button>
      <JtCalendarTitle :month="viewDate" @open="view = $event" />
      <button type="button" class="jt-calendar__nav" aria-label="Next month" @click="nextMonth">
        &rsaquo;
      </button>
    </div>

    <div v-if="view === 'day'" class="jt-calendar__grid">
      <span v-for="weekday in weekdays" :key="weekday" class="jt-calendar__weekday">
        {{ weekday }}
      </span>
      <button
        v-for="day in days"
        :key="day.key"
        type="button"
        class="jt-calendar__day"
        :class="{
          'jt-calendar__day--outside': !day.inMonth,
          'jt-calendar__day--today': day.isToday,
          'jt-calendar__day--selected': day.isSelected,
        }"
        :disabled="day.disabled"
        @click="select(day.date)"
      >
        {{ day.label }}
      </button>
    </div>

    <div v-if="todayButton" class="jt-calendar__today">
      <JtButton size="sm" variant="text" :disabled="todayDisabled" @click="selectToday">
        {{ todayLabel }}
      </JtButton>
    </div>

    <slot name="footer" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { addMonths, isSameDay, startOfDay } from 'date-fns';

import JtButton from '../JtButton/JtButton.vue';
import JtCalendarTitle from './JtCalendarTitle.vue';
import JtMonthYearViews from './JtMonthYearViews.vue';
import { isDayDisabled, monthDays, weekdayLabels } from '@/utils';
import type { CalendarView } from '@/utils';
import type { JtDisabledDate } from '@/types';

const props = defineProps<{
  modelValue?: Date | null;
  min?: Date;
  max?: Date;
  disabledDate?: JtDisabledDate;
  /** Show a button under the days that picks today and brings the view back to it. */
  todayButton?: boolean;
  todayLabel?: string;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: Date] }>();

const viewDate = ref<Date>(props.modelValue ?? new Date());

watch(
  () => props.modelValue,
  (value) => {
    if (value) viewDate.value = value;
  },
);

/** The days, or the month grid or year list opened from the heading. */
const view = ref<CalendarView>('day');
const rootRef = ref<HTMLElement | null>(null);

function onPickMonth(month: Date): void {
  viewDate.value = month;
  void closeViews();
}

/** Back to the days, with the focus on the heading's month. */
async function closeViews(): Promise<void> {
  view.value = 'day';
  await nextTick();
  rootRef.value?.querySelector<HTMLElement>('.jt-calendar__title-button')?.focus();
}

const weekdays = weekdayLabels();

const days = computed(() =>
  monthDays(viewDate.value).map((day) => ({
    ...day,
    isSelected: props.modelValue ? isSameDay(day.date, props.modelValue) : false,
    disabled: isDayDisabled(day.date, props),
  })),
);

function prevMonth(): void {
  viewDate.value = addMonths(viewDate.value, -1);
}

function nextMonth(): void {
  viewDate.value = addMonths(viewDate.value, 1);
}

function select(date: Date): void {
  if (isDayDisabled(date, props)) return;
  emit('update:modelValue', date);
}

// The calendar is mounted each time the popup opens, so "today" is fresh there.
const todayDisabled = computed(() => isDayDisabled(startOfDay(new Date()), props));

/** Pick today, and bring the days of its month back into view (also from the month or year view). */
function selectToday(): void {
  const today = startOfDay(new Date());
  if (isDayDisabled(today, props)) return;
  view.value = 'day';
  viewDate.value = today;
  emit('update:modelValue', today);
}
</script>
