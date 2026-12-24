<template>
  <DocPage
    eyebrow="Data"
    title="Timeline"
    since="0.19.0"
    lead="A vertical history of events, such as the approvals and changes of a record."
  >
    <p>
      Pass the events as
      <code>items</code>
      , in the order to show them. A
      <code>date</code>
      is a
      <code>Date</code>
      , a
      <code>YYYY-MM-DD</code>
      day or an ISO date-time, shown in the
      <code>createJt()</code>
      formats; any other text, such as "Waiting", shows as it is. Mark steps that haven't happened
      yet with
      <code>pending</code>
      .
    </p>
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Approval steps"
      description="Colors and icon-font icons on the markers, and a step that is still to come."
    />
    <DocExample
      :component="ByDay"
      :source="ByDaySrc"
      title="Change history by day"
      description="group-by-day puts the date above the events of a day. Slots draw your own fields."
    />
    <h2>API</h2>
    <DocApiTable title="Props" :rows="api0" />
    <DocApiTable title="JtTimelineItem" :rows="api1" />
    <DocApiTable title="Slots" :rows="api2" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/timeline/Basic.vue';
import BasicSrc from '../../examples/timeline/Basic.vue?raw';
import ByDay from '../../examples/timeline/ByDay.vue';
import ByDaySrc from '../../examples/timeline/ByDay.vue?raw';

const api0: ApiRow[] = [
  {
    name: 'items',
    type: 'JtTimelineItem[]',
    default: '[]',
    description: 'The events, in the order shown.',
  },
  {
    name: 'groupByDay',
    type: 'boolean',
    default: 'false',
    description: 'A heading per day, with only the time on each event.',
  },
  {
    name: 'dateFormat',
    type: 'string',
    description: 'Format of days. The createJt() date format by default.',
  },
  {
    name: 'dateTimeFormat',
    type: 'string',
    description: 'Format of events with a time. The createJt() date-time format by default.',
  },
  {
    name: 'density',
    type: "'comfortable' | 'compact'",
    default: "'comfortable'",
    description: 'compact puts the events closer together.',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'No events yet'",
    description: 'Text without any events.',
  },
  { name: 'label', type: 'string', description: 'Accessible name of the list.' },
];

const api1: ApiRow[] = [
  { name: 'title', type: 'string', description: 'What happened. Required.' },
  { name: 'description', type: 'string', description: 'More text under the title.' },
  { name: 'date', type: 'string | Date | null', description: 'When it happened.' },
  {
    name: 'color',
    type: 'string',
    description: 'Marker color: a theme color name or any CSS color.',
  },
  { name: 'icon', type: 'string', description: 'CSS class of an icon-font icon in the marker.' },
  {
    name: 'pending',
    type: 'boolean',
    description: 'Not done yet: a hollow marker and muted text.',
  },
  {
    name: 'id',
    type: 'string | number',
    description: 'Stable key. The position is used when left out.',
  },
];

const api2: ApiRow[] = [
  { name: '#title', type: '{ item }', description: 'Replaces the title.' },
  { name: '#description', type: '{ item }', description: 'Replaces the description.' },
  { name: '#icon', type: '{ item }', description: 'The inside of the marker.' },
  { name: '#item', type: '{ item, date }', description: 'Replaces everything next to the marker.' },
  { name: '#empty', type: '', description: 'Replaces the empty text.' },
];
</script>
