<template>
  <span class="jt-calendar__title">
    <button
      type="button"
      class="jt-calendar__title-button"
      :aria-label="`${monthName}, choose month`"
      @click="emit('open', 'month')"
    >
      {{ monthName }}
    </button>
    {{ ' ' }}
    <button
      type="button"
      class="jt-calendar__title-button"
      :aria-label="`${year}, choose year`"
      @click="emit('open', 'year')"
    >
      {{ year }}
    </button>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { format } from 'date-fns';

import type { CalendarView } from '@/utils';

/** A calendar's "December 2026" heading, where the month and the year open their own views. */
const props = defineProps<{ month: Date }>();

const emit = defineEmits<{ open: [view: Exclude<CalendarView, 'day'>] }>();

const monthName = computed(() => format(props.month, 'MMMM'));
const year = computed(() => format(props.month, 'yyyy'));
</script>
