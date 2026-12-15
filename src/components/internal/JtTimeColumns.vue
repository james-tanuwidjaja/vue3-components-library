<template>
  <div ref="rootRef" class="jt-time" @keydown="onKeydown">
    <div
      v-for="column in columns"
      :key="column.name"
      class="jt-time__column"
      role="listbox"
      :aria-label="column.label"
    >
      <button
        v-for="option in column.options"
        :key="option.value"
        type="button"
        role="option"
        class="jt-time__option"
        :class="{ 'jt-time__option--selected': option.selected }"
        :aria-selected="option.selected"
        :tabindex="option.value === column.tabStop ? 0 : -1"
        :disabled="option.time === null"
        @click="option.time !== null && emit('update:modelValue', option.time)"
      >
        {{ option.text }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';

import { isTimeAllowed, minutesToTime, timeToMinutes } from '@/utils';

const props = defineProps<{
  /** Selected time, `HH:mm`. */
  modelValue?: string | null;
  min?: string;
  max?: string;
  minuteStep?: number;
  /** Show hours 12, 1-11 with an AM/PM column. */
  hour12?: boolean;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

interface Option {
  value: number;
  text: string;
  selected: boolean;
  /** The time this option picks, or `null` when the limits leave none. */
  time: string | null;
}

const pad = (value: number): string => String(value).padStart(2, '0');
const step = computed(() => Math.min(60, Math.max(1, Math.floor(props.minuteStep ?? 1))));
const limits = computed(() => ({ min: props.min, max: props.max, step: step.value }));

const selected = computed(() => timeToMinutes(props.modelValue));
const hour = computed(() => (selected.value === null ? null : Math.floor(selected.value / 60)));
const minute = computed(() => (selected.value === null ? null : selected.value % 60));

const steps = computed(() =>
  Array.from({ length: Math.ceil(60 / step.value) }, (_, i) => i * step.value),
);

/** The allowed time in an hour that keeps the minutes as close as possible to the current ones. */
function timeInHour(h: number): string | null {
  const target = minute.value ?? 0;
  const allowed = steps.value.filter((m) => isTimeAllowed(h * 60 + m, limits.value));
  if (!allowed.length) return null;
  const closest = allowed.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));
  return minutesToTime(h * 60 + closest);
}

/** The time a minute option picks: in the current hour, or the first hour that allows it. */
function timeAtMinute(m: number): string | null {
  if (hour.value !== null) {
    const time = hour.value * 60 + m;
    return isTimeAllowed(time, limits.value) ? minutesToTime(time) : null;
  }
  for (let h = 0; h < 24; h++) {
    if (isTimeAllowed(h * 60 + m, limits.value)) return minutesToTime(h * 60 + m);
  }
  return null;
}

/** Switch between AM and PM: the same hour on the other half, or the closest one allowed. */
function timeInHalf(half: number): string | null {
  const target = ((hour.value ?? 0) % 12) + half * 12;
  const hours = Array.from({ length: 12 }, (_, i) => i + half * 12)
    .filter((h) => timeInHour(h) !== null)
    .sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
  return hours.length ? timeInHour(hours[0]!) : null;
}

const columns = computed(() => {
  const half = hour.value !== null && hour.value >= 12 ? 1 : 0;

  const hours: Option[] = Array.from({ length: props.hour12 ? 12 : 24 }, (_, i) => {
    const h = props.hour12 ? i + half * 12 : i;
    return {
      value: h,
      text: pad(props.hour12 ? i || 12 : i),
      selected: h === hour.value,
      time: timeInHour(h),
    };
  });
  const minutes: Option[] = steps.value.map((m) => ({
    value: m,
    text: pad(m),
    selected: m === minute.value,
    time: timeAtMinute(m),
  }));
  const halves: Option[] = ['AM', 'PM'].map((text, i) => ({
    value: i,
    text,
    selected: hour.value !== null && i === half,
    time: timeInHalf(i),
  }));

  return [
    { name: 'hours', label: 'Hours', options: hours },
    { name: 'minutes', label: 'Minutes', options: minutes },
    ...(props.hour12 ? [{ name: 'half', label: 'AM/PM', options: halves }] : []),
  ].map((column) => ({
    ...column,
    // One tab stop per column; the arrow keys move between its options.
    tabStop: (
      column.options.find((o) => o.selected && o.time !== null) ??
      column.options.find((o) => o.time !== null)
    )?.value,
  }));
});

const rootRef = ref<HTMLElement | null>(null);
const columnElements = (): HTMLElement[] =>
  Array.from(rootRef.value?.querySelectorAll<HTMLElement>('.jt-time__column') ?? []);

function focusColumn(column: HTMLElement | undefined): void {
  column?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

function onKeydown(event: KeyboardEvent): void {
  const option = event.target as HTMLElement;
  const column = option.closest<HTMLElement>('.jt-time__column');
  if (!column) return;

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const enabled = Array.from(column.querySelectorAll<HTMLElement>('button:not(:disabled)'));
    const next = enabled[enabled.indexOf(option) + (event.key === 'ArrowDown' ? 1 : -1)];
    next?.focus();
    next?.click();
  } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    const all = columnElements();
    focusColumn(all[all.indexOf(column) + (event.key === 'ArrowRight' ? 1 : -1)]);
  }
}

/** Bring the selected options into view, without scrolling the page. */
async function showSelected(): Promise<void> {
  await nextTick();
  for (const column of columnElements()) {
    const option = column.querySelector<HTMLElement>('.jt-time__option--selected');
    if (!option) continue;
    column.scrollTop = option.offsetTop - (column.clientHeight - option.offsetHeight) / 2;
  }
}

onMounted(showSelected);
watch(() => props.modelValue, showSelected);

defineExpose({ focus: () => focusColumn(columnElements()[0]) });
</script>
