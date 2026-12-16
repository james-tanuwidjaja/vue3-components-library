<template>
  <DocPage
    eyebrow="Pickers"
    title="Time Picker"
    since="0.13.0"
    lead="A time of day, for schedules and shifts. Type it or pick it from columns; the value is always a 24-hour HH:mm string."
  >
    <p>
      Typing is forgiving:
      <code>8</code>
      ,
      <code>830</code>
      ,
      <code>0830</code>
      ,
      <code>8:30</code>
      and
      <code>8:30 pm</code>
      all work. Text that isn't a time goes back to the last value. From the keyboard, the down
      arrow opens the columns, the arrow keys move through them and Esc closes them.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="24-hour by default. display-format='hh:mm a' shows AM/PM; the value stays 24-hour. Set the clock for the whole app with createJt({ locale: { timeFormat } })."
    />
    <DocExample
      :component="Limits"
      :source="LimitsSrc"
      title="Limits and steps"
      description="min and max bound the time, minute-step sets the minutes offered. A typed time moves to the nearest one allowed."
    />

    <p>
      Without a visible
      <code>label</code>
      , name the field with
      <code>aria-label</code>
      : it goes to the field's control, not its wrapper (see
      <router-link to="/components/select">Select</router-link>
      ).
    </p>
    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/time-picker/Basic.vue';
import BasicSrc from '../../examples/time-picker/Basic.vue?raw';
import Limits from '../../examples/time-picker/Limits.vue';
import LimitsSrc from '../../examples/time-picker/Limits.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'string | null',
    description: 'A 24-hour HH:mm time (v-model), whatever the display format.',
  },
  {
    name: 'displayFormat',
    type: 'string',
    default: "'HH:mm'",
    description: "Display format; 'hh:mm a' for AM/PM. Defaults to the app's timeFormat.",
  },
  { name: 'min', type: 'string', description: 'Earliest time, HH:mm.' },
  { name: 'max', type: 'string', description: 'Latest time, HH:mm.' },
  {
    name: 'minuteStep',
    type: 'number',
    default: '1',
    description: 'Minutes between the times offered; a typed time is rounded to it.',
  },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button.' },
  { name: 'rules', type: 'ValidationRule[]', description: 'Validation rules.' },
  {
    name: 'label \u00b7 placeholder \u00b7 hint \u00b7 name \u00b7 required \u00b7 errorMessages',
    type: 'props',
    description: 'The same as on the other fields.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the field.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show a skeleton.' },
  {
    name: 'density',
    type: "'comfortable' | 'compact'",
    default: "'comfortable'",
    description: 'Field height.',
  },
];
</script>
