<template>
  <DocPage
    eyebrow="Data"
    title="Calendar View"
    since="0.19.0"
    lead="A month of events, such as leave, deadlines or deliveries."
  >
    <p>
      Pass
      <code>events</code>
      with a
      <code>start</code>
      and, for several days, an
      <code>end</code>
      , which is included. A
      <code>YYYY-MM-DD</code>
      start is an all-day event; a
      <code>Date</code>
      or an ISO date-time also shows the time. When a day has more than
      <code>max-events</code>
      , a button opens the whole list.
      <code>v-model:month</code>
      holds the month as
      <code>YYYY-MM</code>
      , so you can load its events when it changes.
    </p>
    <p>
      To pick a date in a form, use
      <RouterLink to="/components/date-picker">Date Picker</RouterLink>
      .
    </p>
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Team calendar"
      description="Events over several days, colors, a full day, and clicks on days and events."
    />
    <DocExample
      :component="Slots"
      :source="SlotsSrc"
      title="Your own events"
      description="The #event slot draws each event; #actions adds a button to the toolbar."
    />
    <h2>API</h2>
    <DocApiTable title="Props" :rows="api0" />
    <DocApiTable title="JtCalendarEvent" :rows="api1" />
    <DocApiTable title="Events and slots" :rows="api2" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/calendar-view/Basic.vue';
import BasicSrc from '../../examples/calendar-view/Basic.vue?raw';
import Slots from '../../examples/calendar-view/Slots.vue';
import SlotsSrc from '../../examples/calendar-view/Slots.vue?raw';

const api0: ApiRow[] = [
  {
    name: 'events',
    type: 'JtCalendarEvent[]',
    default: '[]',
    description: 'The events, in any order.',
  },
  {
    name: 'month',
    type: 'string',
    description: 'The month shown, as YYYY-MM. v-model:month; the current month when left out.',
  },
  {
    name: 'weekStartsOn',
    type: '0 - 6',
    default: '0',
    description: 'First day of the week: 0 is Sunday, 1 is Monday.',
  },
  {
    name: 'maxEvents',
    type: 'number',
    default: '3',
    description: 'Events shown per day; the others are behind a button.',
  },
  {
    name: 'todayLabel',
    type: 'string',
    default: "'Today'",
    description: 'Text of the button back to the current month.',
  },
  {
    name: 'moreText',
    type: '(count) => string',
    default: '(count) => `+${count} more`',
    description: "Text of the button for the events that don't fit.",
  },
  { name: 'label', type: 'string', default: "'Calendar'", description: 'Accessible name.' },
];

const api1: ApiRow[] = [
  { name: 'id', type: 'string | number', description: 'Stable key. Required.' },
  { name: 'title', type: 'string', description: 'Text of the event. Required.' },
  {
    name: 'start',
    type: 'string | Date',
    description: 'First day, with a time or without. Required.',
  },
  { name: 'end', type: 'string | Date | null', description: 'Last day, included.' },
  {
    name: 'color',
    type: 'string',
    default: "'primary'",
    description: 'A theme color name or any CSS color.',
  },
];

const api2: ApiRow[] = [
  { name: 'event-click', type: '(event)', description: 'An event was clicked.' },
  { name: 'day-click', type: '(day: string)', description: 'A day was clicked, as YYYY-MM-DD.' },
  { name: 'update:month', type: '(month: string)', description: 'Another month is shown.' },
  { name: '#event', type: '{ event, time }', description: 'The inside of each event.' },
  { name: '#actions', type: '', description: 'The end of the toolbar.' },
];
</script>
