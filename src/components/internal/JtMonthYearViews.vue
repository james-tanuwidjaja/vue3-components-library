<template>
  <div class="jt-calendar__views" @keydown="onKeydown">
    <div class="jt-calendar__header">
      <button
        v-if="mode === 'month'"
        type="button"
        class="jt-calendar__nav"
        aria-label="Previous year"
        :disabled="!canMoveYear(-1)"
        @click="moveYear(-1)"
      >
        &lsaquo;
      </button>
      <span v-else class="jt-range__nav-space"></span>
      <span class="jt-calendar__title">
        <button
          type="button"
          class="jt-calendar__title-button"
          :class="{ 'jt-calendar__title-button--open': mode === 'year' }"
          :aria-label="mode === 'year' ? `${year}, back to months` : `${year}, choose year`"
          :aria-expanded="mode === 'year'"
          @click="toggleYears"
        >
          {{ year }}
        </button>
      </span>
      <button
        v-if="mode === 'month'"
        type="button"
        class="jt-calendar__nav"
        aria-label="Next year"
        :disabled="!canMoveYear(1)"
        @click="moveYear(1)"
      >
        &rsaquo;
      </button>
      <span v-else class="jt-range__nav-space"></span>
    </div>

    <div
      ref="listRef"
      class="jt-calendar__periods"
      :class="mode === 'month' ? 'jt-calendar__periods--months' : 'jt-calendar__periods--years'"
      role="group"
      :aria-label="mode === 'month' ? `Months of ${year}` : 'Years'"
    >
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="jt-calendar__period"
        :class="{
          'jt-calendar__period--current': item.isCurrent,
          'jt-calendar__period--selected': item.key === selectedKey,
        }"
        :data-period="item.key"
        :aria-label="item.name"
        :aria-pressed="item.key === selectedKey"
        :tabindex="item.key === tabStop ? 0 : -1"
        :disabled="item.disabled"
        @click="pick(item)"
        @focus="focusedKey = item.key"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { format } from 'date-fns';

import { yearList, yearMonths } from '@/utils';
import type { CalendarPeriod, CalendarView } from '@/utils';
import type { JtDisabledDate } from '@/types';

/**
 * The month grid and the year list that replace a calendar's days while picking a far-off month.
 * Picking a year opens the month grid of that year; picking a month emits it. Esc emits `close`.
 */
const props = defineProps<{
  /** The month the calendar shows. */
  month: Date;
  /** The view to open with. */
  view: Exclude<CalendarView, 'day'>;
  min?: Date;
  max?: Date;
  disabledDate?: JtDisabledDate;
}>();

const emit = defineEmits<{
  /** A month was picked: its first day. */
  pick: [month: Date];
  close: [];
}>();

const mode = ref(props.view);
const year = ref(props.month.getFullYear());

const items = computed<CalendarPeriod[]>(() =>
  mode.value === 'month' ? yearMonths(year.value, props) : yearList(year.value, props),
);

const selectedKey = computed(() =>
  mode.value === 'month' ? format(props.month, 'yyyy-MM') : String(year.value),
);

/** The one item in the tab order; the arrow keys move between the others. */
const focusedKey = ref<string | null>(null);
const tabStop = computed(() => {
  const enabled = items.value.filter((item) => !item.disabled);
  const current = items.value.find((item) => item.isCurrent)?.key;
  const wanted = [focusedKey.value, selectedKey.value, current];
  return wanted.find((key) => enabled.some((item) => item.key === key)) ?? enabled[0]?.key;
});

function canMoveYear(by: number): boolean {
  const next = year.value + by;
  if (by < 0 && props.min) return next >= props.min.getFullYear();
  if (by > 0 && props.max) return next <= props.max.getFullYear();
  return true;
}

function moveYear(by: number): void {
  year.value += by;
  focusedKey.value = null;
}

function toggleYears(): void {
  mode.value = mode.value === 'year' ? 'month' : 'year';
  focusedKey.value = null;
  void showTabStop({ center: true });
}

function pick(item: CalendarPeriod): void {
  if (item.disabled) return;
  if (mode.value === 'year') {
    year.value = item.date.getFullYear();
    mode.value = 'month';
    focusedKey.value = null;
    void showTabStop({ focus: true, center: true });
    return;
  }
  emit('pick', item.date);
}

const listRef = ref<HTMLElement | null>(null);

/** Focus the tab stop, and scroll it to the middle of the year list when the list changes. */
async function showTabStop({ focus = false, center = false }): Promise<void> {
  await nextTick();
  const list = listRef.value;
  const el = list?.querySelector<HTMLElement>('.jt-calendar__period[tabindex="0"]');
  if (!list || !el) return;
  if (center && mode.value === 'year') {
    list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
  }
  if (focus) el.focus({ preventScroll: center });
}

/** Grid steps for the arrow keys: three months or four years to a row. */
function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    emit('close');
    return;
  }
  const key = (event.target as HTMLElement).dataset.period;
  if (!key) return;
  const columns = mode.value === 'month' ? 3 : 4;
  const steps: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -columns,
    ArrowDown: columns,
  };
  const step = steps[event.key];
  if (!step) return;
  event.preventDefault();
  const list = items.value;
  for (
    let i = list.findIndex((item) => item.key === key) + step;
    i >= 0 && i < list.length;
    i += step
  ) {
    if (!list[i].disabled) {
      focusedKey.value = list[i].key;
      void showTabStop({ focus: true });
      return;
    }
  }
}

onMounted(() => void showTabStop({ focus: true, center: true }));
</script>
