<template>
  <section class="jt-month" :aria-label="label">
    <header class="jt-month__toolbar">
      <div class="jt-month__nav">
        <button
          type="button"
          class="jt-calendar__nav"
          aria-label="Previous month"
          @click="move(-1)"
        >
          &lsaquo;
        </button>
        <button type="button" class="jt-calendar__nav" aria-label="Next month" @click="move(1)">
          &rsaquo;
        </button>
        <JtButton size="sm" variant="outlined" color="secondary" @click="goToday">
          {{ todayLabel }}
        </JtButton>
      </div>
      <h3 class="jt-month__title" aria-live="polite">{{ formatDay(shown, 'MMMM yyyy') }}</h3>
      <div v-if="$slots.actions" class="jt-month__actions"><slot name="actions" /></div>
    </header>

    <div class="jt-month__scroll">
      <div class="jt-month__grid" :style="{ '--_lanes': maxEvents + 1 }">
        <div class="jt-month__weekdays" aria-hidden="true">
          <span v-for="day in weeks[0].days" :key="day.key">{{ formatDay(day.date, 'EEE') }}</span>
        </div>

        <div v-for="week in weeks" :key="week.key" class="jt-month__week">
          <div
            v-for="(day, column) in week.days"
            :key="day.key"
            class="jt-month__day"
            :class="{
              'jt-month__day--outside': !day.inMonth,
              'jt-month__day--today': day.isToday,
            }"
            :style="{ gridColumn: column + 1 }"
            @click="emit('day-click', day.key)"
          >
            <button
              type="button"
              class="jt-month__date"
              :aria-label="dayLabel(day.date, day.total)"
              :aria-current="day.isToday ? 'date' : undefined"
            >
              {{ day.label }}
            </button>
          </div>

          <button
            v-for="segment in week.segments"
            :key="segment.placed.event.id"
            type="button"
            class="jt-month__event"
            :class="{
              'jt-month__event--continued': segment.continued,
              'jt-month__event--continues': segment.continues,
            }"
            :style="{
              ...colorStyle(segment.placed),
              gridColumn: `${segment.from + 1} / span ${segment.span}`,
              gridRow: segment.lane + 2,
            }"
            :aria-label="eventLabel(segment.placed)"
            :title="segment.placed.event.title"
            @click="emit('event-click', segment.placed.event)"
          >
            <slot name="event" :event="segment.placed.event" :time="timeOf(segment.placed)">
              <span v-if="segment.placed.time && !segment.continued" class="jt-month__time">
                {{ timeOf(segment.placed) }}
              </span>
              {{ segment.placed.event.title }}
            </slot>
          </button>

          <template v-for="(day, column) in week.days" :key="day.key">
            <div
              v-if="day.hidden"
              class="jt-month__more"
              :style="{ gridColumn: column + 1, gridRow: maxEvents + 2 }"
            >
              <JtPopover
                :open="openDay === day.key"
                :match-width="false"
                @update:open="openDay = $event ? day.key : null"
              >
                <template #reference>
                  <button
                    type="button"
                    class="jt-month__more-button"
                    :aria-expanded="openDay === day.key"
                    :aria-label="`${day.hidden} more on ${formatDay(day.date, 'd MMMM yyyy')}`"
                    @click="toggleDay(day.key)"
                  >
                    {{ moreText(day.hidden) }}
                  </button>
                </template>
                <div
                  :ref="focusPanel"
                  class="jt-month__panel"
                  role="group"
                  tabindex="-1"
                  :aria-label="dayLabel(day.date, day.total)"
                >
                  <div class="jt-month__panel-title">{{ formatDay(day.date, 'EEEE d MMMM') }}</div>
                  <button
                    v-for="placed in eventsOn(day.date)"
                    :key="placed.event.id"
                    type="button"
                    class="jt-month__event"
                    :style="colorStyle(placed)"
                    :aria-label="eventLabel(placed)"
                    @click="pickFromPanel(placed.event)"
                  >
                    <slot name="event" :event="placed.event" :time="timeOf(placed)">
                      <span v-if="placed.time" class="jt-month__time">{{ timeOf(placed) }}</span>
                      {{ placed.event.title }}
                    </slot>
                  </button>
                </div>
              </JtPopover>
            </div>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch, type ComponentPublicInstance } from 'vue';
import { addMonths, format, isValid, parseISO, startOfMonth } from 'date-fns';

import JtButton from '../JtButton/JtButton.vue';
import JtPopover from '../internal/JtPopover.vue';
import { useJtConfig } from '@/composables';
import { monthDays } from '@/utils/calendar.util';
import { placeEvents, weekSegments, type PlacedEvent } from '@/utils/calendar-events.util';
import { toCssColor } from '@/utils/color.util';
import { formatDate } from '@/utils/date.util';
import type { JtCalendarEvent, JtWeekDay } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The events, in any order. */
    events?: JtCalendarEvent[];
    /** The month shown (`v-model:month`), as `YYYY-MM`. Starts at the current month when left out. */
    month?: string;
    /** First day of the week: 0 is Sunday (default), 1 is Monday. */
    weekStartsOn?: JtWeekDay;
    /** Events shown per day; the others are behind a "+2 more" button. */
    maxEvents?: number;
    /** Text of the button that goes back to the current month. */
    todayLabel?: string;
    /** Text of the button for the events that don't fit. */
    moreText?: (count: number) => string;
    /** Accessible name of the calendar. */
    label?: string;
  }>(),
  {
    events: () => [],
    month: undefined,
    weekStartsOn: 0,
    maxEvents: 3,
    todayLabel: 'Today',
    moreText: (count: number) => `+${count} more`,
    label: 'Calendar',
  },
);

const emit = defineEmits<{
  'update:month': [month: string];
  /** An event was clicked. */
  'event-click': [event: JtCalendarEvent];
  /** A day was clicked, as `YYYY-MM-DD`. */
  'day-click': [day: string];
}>();

defineSlots<{
  /** The inside of each event. `time` is empty for all-day events. */
  event?: (props: { event: JtCalendarEvent; time: string }) => unknown;
  /** The end of the toolbar, e.g. a filter or a New event button. */
  actions?: () => unknown;
}>();

const config = useJtConfig();

function toMonth(value: string | undefined): Date {
  const date = value ? parseISO(value) : null;
  return startOfMonth(date && isValid(date) ? date : new Date());
}

const shown = ref(toMonth(props.month));
watch(
  () => props.month,
  (value) => {
    if (value) shown.value = toMonth(value);
  },
);

/** The day whose "+2 more" list is open. */
const openDay = ref<string | null>(null);

function show(month: Date): void {
  openDay.value = null;
  shown.value = startOfMonth(month);
  emit('update:month', format(month, 'yyyy-MM'));
}

const move = (by: number): void => show(addMonths(shown.value, by));
const goToday = (): void => show(new Date());

const allPlaced = computed(() => placeEvents(props.events));

const eventsOn = (date: Date): PlacedEvent[] =>
  allPlaced.value.filter((p) => p.first <= date && p.last >= date);

const weeks = computed(() => {
  const days = monthDays(shown.value, props.weekStartsOn);
  return Array.from({ length: days.length / 7 }, (_, i) => {
    const week = days.slice(i * 7, i * 7 + 7);
    const all = weekSegments(allPlaced.value, week[0].date);
    const covers = (column: number) =>
      all.filter((s) => s.from <= column && column < s.from + s.span);
    return {
      key: week[0].key,
      segments: all.filter((s) => s.lane < props.maxEvents),
      days: week.map((day, column) => {
        const here = covers(column);
        return {
          ...day,
          total: here.length,
          hidden: here.filter((s) => s.lane >= props.maxEvents).length,
        };
      }),
    };
  });
});

const formatDay = (date: Date, pattern: string): string => format(date, pattern);

const timeOf = (p: PlacedEvent): string =>
  p.time ? formatDate(p.time, config.locale.timeFormat) : '';

const colorStyle = (p: PlacedEvent) => ({ '--_event': toCssColor(p.event.color ?? 'primary') });

function dayLabel(date: Date, count: number): string {
  const day = format(date, 'EEEE, d MMMM yyyy');
  return count ? `${day}, ${count} ${count === 1 ? 'event' : 'events'}` : day;
}

function eventLabel(p: PlacedEvent): string {
  const first = format(p.first, 'd MMMM');
  const days = p.last > p.first ? `${first} to ${format(p.last, 'd MMMM')}` : first;
  return [p.event.title, days, timeOf(p)].filter(Boolean).join(', ');
}

function toggleDay(key: string): void {
  openDay.value = openDay.value === key ? null : key;
}

/** Move the focus into the list when it opens, so Tab goes on to its events. */
let panel: Element | null = null;
function focusPanel(el: Element | ComponentPublicInstance | null): void {
  if (el instanceof HTMLElement && el !== panel) {
    // After the popover has placed the panel, so focusing can't scroll the page.
    void Promise.resolve().then(() => el.focus({ preventScroll: true }));
  }
  panel = el instanceof Element ? el : null;
}

function pickFromPanel(event: JtCalendarEvent): void {
  openDay.value = null;
  emit('event-click', event);
}
</script>
