<template>
  <DocPage
    eyebrow="Pickers"
    title="Date Range Picker"
    since="0.13.0"
    lead="A first and last day in one field, for periods and report filters. The second click sets the range and closes the calendar."
  >
    <p>
      Bind the range as one value with
      <code>v-model</code>
      (
      <code>{ start, end }</code>
      or
      <code>null</code>
      ), or as two with
      <code>v-model:start</code>
      and
      <code>v-model:end</code>
      when your data keeps the days in separate fields. Days are
      <code>YYYY-MM-DD</code>
      strings and both belong to the range. For times too, use the
      <RouterLink to="/components/date-time-range-picker">Date Time Range Picker</RouterLink>
      .
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="Click the first and the last day, in either order. The same day twice is a range of one day."
    />
    <DocExample
      :component="FlatForm"
      :source="FlatFormSrc"
      title="Two fields in a form"
      description="start-name and end-name are the keys in the form's initialValues, so reset and the dirty check work on flat data."
    />
    <DocExample
      :component="ReportFilter"
      :source="ReportFilterSrc"
      title="Report filter with shortcuts"
      description="presets adds Today, Yesterday, Last 7 days, Last 30 days, This month and Last month. With max set to today, This month ends today."
    />
    <DocExample
      :component="Limits"
      :source="LimitsSrc"
      title="Limits and your own shortcuts"
      description="min-days and max-days count both ends. A range can include blocked days, but can't start or end on one."
    />
    <DocExample
      :component="MonthYear"
      :source="MonthYearSrc"
      title="Month and year"
      since="0.15.0"
      description="Click a month or a year in either heading to pick from a month grid or a scrolling year list. The picked month takes the place of the one you clicked. Months and years outside min and max can't be picked."
    />

    <h2>Keyboard</h2>
    <p>
      Enter, Space or the down arrow opens the calendar. The arrow keys move by day and week, Page
      Up and Page Down by month, Home and End to the edges of the week. Enter picks a day and Esc
      closes the calendar without changing the range. In the month grid and the year list, the arrow
      keys move, Enter picks and Esc goes back to the days.
    </p>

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
    <DocApiTable title="Shortcut (JtRangePreset)" :rows="apiPreset" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/date-range-picker/Basic.vue';
import BasicSrc from '../../examples/date-range-picker/Basic.vue?raw';
import FlatForm from '../../examples/date-range-picker/FlatForm.vue';
import FlatFormSrc from '../../examples/date-range-picker/FlatForm.vue?raw';
import ReportFilter from '../../examples/date-range-picker/ReportFilter.vue';
import ReportFilterSrc from '../../examples/date-range-picker/ReportFilter.vue?raw';
import Limits from '../../examples/date-range-picker/Limits.vue';
import LimitsSrc from '../../examples/date-range-picker/Limits.vue?raw';
import MonthYear from '../../examples/date-range-picker/MonthYear.vue';
import MonthYearSrc from '../../examples/date-range-picker/MonthYear.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'JtDateRange | null',
    description: '{ start, end } as YYYY-MM-DD strings (v-model). null while either is missing.',
  },
  {
    name: 'start \u00b7 end',
    type: 'string | null',
    description: 'The two days on their own (v-model:start and v-model:end).',
  },
  {
    name: 'displayFormat',
    type: 'string',
    default: "'DD/MM/YYYY'",
    description: "Display format of each day. Defaults to the app's dateFormat.",
  },
  {
    name: 'presets',
    type: 'boolean | JtRangePreset[]',
    default: 'false',
    description:
      'Shortcuts beside the calendar: the built-in ones, or your own list. They are cut to min and max, and disabled when nothing is left.',
  },
  { name: 'min', type: 'Date | string', description: 'Earliest day.' },
  { name: 'max', type: 'Date | string', description: 'Latest day.' },
  { name: 'minDays', type: 'number', description: 'Fewest days, counting both ends.' },
  { name: 'maxDays', type: 'number', description: 'Most days, counting both ends.' },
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
    description: "Keys of the two days in the form's initialValues, with v-model:start and :end.",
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
    type: 'JtDateRange | (() => JtDateRange)',
    description: 'The range to pick. A function is called each time the picker opens.',
  },
];
</script>
