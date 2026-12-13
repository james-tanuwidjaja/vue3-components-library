<template>
  <div class="jt-calendar">
    <div class="jt-calendar__header">
      <button type="button" class="jt-calendar__nav" aria-label="Previous month" @click="prevMonth">
        &lsaquo;
      </button>
      <span class="jt-calendar__title">{{ title }}</span>
      <button type="button" class="jt-calendar__nav" aria-label="Next month" @click="nextMonth">
        &rsaquo;
      </button>
    </div>

    <div class="jt-calendar__grid">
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

    <slot name="footer" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { addMonths, format, isSameDay } from 'date-fns';

import { isDayDisabled, monthDays, weekdayLabels } from '@/utils';
import type { JtDisabledDate } from '@/types';

const props = defineProps<{
  modelValue?: Date | null;
  min?: Date;
  max?: Date;
  disabledDate?: JtDisabledDate;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: Date] }>();

const viewDate = ref<Date>(props.modelValue ?? new Date());

watch(
  () => props.modelValue,
  (value) => {
    if (value) viewDate.value = value;
  },
);

const title = computed(() => format(viewDate.value, 'MMMM yyyy'));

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
</script>
