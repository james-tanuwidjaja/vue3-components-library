<template>
  <DocPage
    eyebrow="Pickers"
    title="Date Time Range Picker"
    since="0.13.0"
    lead="A start and end with times, for bookings and log filters. Pick the days, set the times and confirm with OK."
  >
    <p>
      It works like the
      <RouterLink to="/components/date-range-picker">Date Range Picker</RouterLink>
      , with
      <code>Date</code>
      values: bind
      <code>v-model</code>
      to
      <code>{ start, end }</code>
      or
      <code>null</code>
      , or use
      <code>v-model:start</code>
      and
      <code>v-model:end</code>
      . New days run from 00:00 to 23:59 until you change the times. Times are whole minutes, so the
      end of a full day is 23:59:00.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="Type a time or pick it from the columns, here every 15 minutes. Cancel, Esc or a click outside drops the changes."
    />
    <DocExample
      :component="LogFilter"
      :source="LogFilterSrc"
      title="12-hour clock and shortcuts"
      description="An AM/PM display-format also applies to the time fields. A shortcut fills the days and times; OK confirms them."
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
    <DocApiTable title="Shortcut (JtRangePreset<JtDateTimeRange>)" :rows="apiPreset" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/date-time-range-picker/Basic.vue';
import BasicSrc from '../../examples/date-time-range-picker/Basic.vue?raw';
import LogFilter from '../../examples/date-time-range-picker/LogFilter.vue';
import LogFilterSrc from '../../examples/date-time-range-picker/LogFilter.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'JtDateTimeRange | null',
    description: '{ start, end } as Dates (v-model). null while either is missing.',
  },
  {
    name: 'start \u00b7 end',
    type: 'Date | null',
    description: 'The two moments on their own (v-model:start and v-model:end).',
  },
  {
    name: 'displayFormat',
    type: 'string',
    default: "'DD/MM/YYYY HH:mm'",
    description:
      "Display format of each end. With AM/PM ('hh:mm a') the time fields use a 12-hour clock too. Defaults to the app's dateTimeFormat.",
  },
  {
    name: 'minuteStep',
    type: 'number',
    default: '1',
    description: 'Minutes between the times offered; a typed time is rounded to it.',
  },
  {
    name: 'presets',
    type: 'boolean | JtRangePreset<JtDateTimeRange>[]',
    default: 'false',
    description:
      'Shortcuts beside the calendar: the built-in ones, or your own list. They are cut to min and max, and disabled when nothing is left.',
  },
  {
    name: 'min',
    type: 'Date | string',
    description: 'Earliest moment; a YYYY-MM-DD string allows that whole day.',
  },
  {
    name: 'max',
    type: 'Date | string',
    description: 'Latest moment; a YYYY-MM-DD string allows that whole day.',
  },
  {
    name: 'disabledDate',
    type: '(date: Date) => boolean',
    description: "Return true for a day the range can't start or end on.",
  },
  {
    name: 'name',
    type: 'string',
    description: "Key of the { start, end } object in the form's initialValues.",
  },
  {
    name: 'startName \u00b7 endName',
    type: 'string',
    description: "Keys of the two ends in the form's initialValues, with v-model:start and :end.",
  },
  {
    name: 'rules',
    type: 'ValidationRule[]',
    description: 'Validation rules. They get { start, end }, or null while either is missing.',
  },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button.' },
  {
    name: 'label \u00b7 placeholder \u00b7 hint \u00b7 required \u00b7 errorMessages',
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

const apiPreset: ApiRow[] = [
  { name: 'label', type: 'string', description: 'Text of the shortcut.' },
  {
    name: 'range',
    type: 'JtDateTimeRange | (() => JtDateTimeRange)',
    description: 'The range to fill in. A function is called each time the picker opens.',
  },
];
</script>
