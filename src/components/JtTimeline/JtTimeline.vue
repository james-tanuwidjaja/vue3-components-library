<template>
  <div class="jt-timeline" :class="`jt-timeline--${density}`">
    <template v-for="group in groups" :key="group.key">
      <h3 v-if="groupByDay && group.heading" class="jt-timeline__day">{{ group.heading }}</h3>
      <ol class="jt-timeline__list" :aria-label="listLabel(group.heading)">
        <li
          v-for="entry in group.entries"
          :key="entry.key"
          class="jt-timeline__item"
          :class="{ 'jt-timeline__item--pending': entry.item.pending }"
          :style="entry.item.color ? { '--_marker': toCssColor(entry.item.color) } : undefined"
        >
          <span
            class="jt-timeline__marker"
            :class="{ 'jt-timeline__marker--icon': entry.item.icon || $slots.icon }"
            aria-hidden="true"
          >
            <slot name="icon" :item="entry.item">
              <i v-if="entry.item.icon" :class="entry.item.icon"></i>
            </slot>
          </span>
          <div class="jt-timeline__content">
            <slot name="item" :item="entry.item" :date="entry.date">
              <div class="jt-timeline__head">
                <span class="jt-timeline__title">
                  <slot name="title" :item="entry.item">{{ entry.item.title }}</slot>
                </span>
                <time v-if="entry.date" class="jt-timeline__date" :datetime="entry.datetime">
                  {{ entry.date }}
                </time>
              </div>
              <div
                v-if="entry.item.description || $slots.description"
                class="jt-timeline__description"
              >
                <slot name="description" :item="entry.item">{{ entry.item.description }}</slot>
              </div>
            </slot>
          </div>
        </li>
      </ol>
    </template>
    <div v-if="!items.length" class="jt-timeline__empty">
      <slot name="empty">{{ emptyText }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { isValid, parseISO } from 'date-fns';

import { useDefaults, useJtConfig } from '@/composables';
import { formatDate, formatISODate } from '@/utils/date.util';
import { toCssColor } from '@/utils/color.util';
import type { JtDensity, JtTimelineItem } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The events, shown in this order: sort them newest or oldest first yourself. */
    items?: JtTimelineItem[];
    /** Put a heading with the date above the events of each day, and only the time on each. */
    groupByDay?: boolean;
    /** Date format of events without a time and of the day headings. Defaults to the `createJt()` one. */
    dateFormat?: string;
    /** Format of events with a time. Defaults to the `createJt()` date-time format. */
    dateTimeFormat?: string;
    /** `compact` puts the events closer together. */
    density?: JtDensity;
    /** Text without any events. The `empty` slot replaces it. */
    emptyText?: string;
    /** Accessible name of the list. */
    label?: string;
  }>(),
  {
    items: () => [],
    groupByDay: false,
    density: undefined,
    emptyText: 'No events yet',
  },
);

defineSlots<{
  /** Replaces everything next to the marker. */
  item?: (props: { item: JtTimelineItem; date: string }) => unknown;
  title?: (props: { item: JtTimelineItem }) => unknown;
  description?: (props: { item: JtTimelineItem }) => unknown;
  /** The inside of the marker. */
  icon?: (props: { item: JtTimelineItem }) => unknown;
  empty?: () => unknown;
}>();

const config = useJtConfig();
const pick = useDefaults('JtTimeline');
const density = computed(() => pick<JtDensity>('density', props.density, 'comfortable'));
const dayFormat = computed(() => props.dateFormat ?? config.locale.dateFormat);

interface Entry {
  key: string | number;
  item: JtTimelineItem;
  /** The date as shown. */
  date: string;
  /** Machine-readable date, for `<time>`. */
  datetime?: string;
}

interface Group {
  key: string;
  heading: string;
  entries: Entry[];
}

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function toEntry(item: JtTimelineItem, index: number): Entry & { day: string; heading: string } {
  const key = item.id ?? index;
  const raw = item.date;
  if (!raw) return { key, item, date: '', day: '', heading: '' };
  const date = typeof raw === 'string' ? parseISO(raw) : raw;
  // Not a date, such as "last week": show the text, and leave it out of the days.
  if (!isValid(date)) return { key, item, date: String(raw), day: '', heading: '' };
  const day = formatISODate(date);
  const heading = formatDate(date, dayFormat.value);
  if (typeof raw === 'string' && DAY_ONLY.test(raw)) {
    return { key, item, date: props.groupByDay ? '' : heading, datetime: raw, day, heading };
  }
  const format = props.groupByDay
    ? config.locale.timeFormat
    : (props.dateTimeFormat ?? config.locale.dateTimeFormat);
  return { key, item, date: formatDate(date, format), datetime: date.toISOString(), day, heading };
}

/** One group without `group-by-day`; otherwise one per run of events on the same day. */
const groups = computed<Group[]>(() => {
  const entries = props.items.map(toEntry);
  if (!props.groupByDay) return entries.length ? [{ key: 'all', heading: '', entries }] : [];
  const list: (Group & { day: string })[] = [];
  entries.forEach((entry, index) => {
    const last = list[list.length - 1];
    if (last && last.day === entry.day) last.entries.push(entry);
    else {
      const { day, heading } = entry;
      list.push({ key: `${day}-${index}`, day, heading, entries: [entry] });
    }
  });
  return list;
});

function listLabel(heading: string): string | undefined {
  if (!props.groupByDay || !heading) return props.label;
  return props.label ? `${props.label}, ${heading}` : heading;
}
</script>
