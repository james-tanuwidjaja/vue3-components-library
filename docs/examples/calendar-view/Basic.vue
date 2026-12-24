<template>
  <JtCalendarView
    v-model:month="month"
    :events="events"
    :week-starts-on="1"
    label="Team calendar"
    @event-click="log = `Event: ${$event.title}`"
    @day-click="log = `Day: ${$event}`"
  />
  <p>{{ log }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtCalendarView, type JtCalendarEvent } from '@james-tanuwidjaja/vue3-components';

const month = ref('2026-12');
const log = ref('Click a day or an event.');

const events: JtCalendarEvent[] = [
  { id: 1, title: 'Tobias on leave', start: '2026-12-10', end: '2026-12-15', color: 'success' },
  { id: 2, title: 'Stand-up', start: '2026-12-14T09:00' },
  { id: 3, title: 'Budget review', start: '2026-12-14T11:00', color: 'warning' },
  { id: 4, title: 'Interview', start: '2026-12-14T14:30', color: 'info' },
  { id: 5, title: 'Team dinner', start: '2026-12-14T19:00', color: '#7c3aed' },
  { id: 6, title: 'Office closed', start: '2026-12-24', end: '2026-12-28', color: 'danger' },
];
</script>
