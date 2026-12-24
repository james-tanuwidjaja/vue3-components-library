<template>
  <JtCalendarView month="2026-12" :events="shifts" :max-events="2" label="Shifts">
    <template #actions>
      <JtButton size="sm">New shift</JtButton>
    </template>
    <template #event="{ event, time }">
      <i :class="event.icon" aria-hidden="true"></i>
      {{ time }} {{ event.title }}
    </template>
  </JtCalendarView>
</template>

<script setup lang="ts">
import { JtButton, JtCalendarView, type JtCalendarEvent } from '@james-tanuwidjaja/vue3-components';

// Extra fields, such as icon, reach the slot.
const shifts: JtCalendarEvent[] = [1, 2, 3, 7, 8, 9].flatMap((day) => {
  const date = `2026-12-0${day}`;
  return [
    { id: `${day}-am`, title: 'Leila', start: `${date}T07:00`, icon: 'mdi mdi-weather-sunny' },
    {
      id: `${day}-pm`,
      title: 'Oscar',
      start: `${date}T15:00`,
      icon: 'mdi mdi-weather-night',
      color: 'secondary',
    },
  ];
});
</script>
