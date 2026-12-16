<template>
  <DocPage
    eyebrow="Pickers"
    title="Date Picker"
    lead="A calendar input. Clicking a day commits immediately (no confirm), with a dual v-model."
  >
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="v-model is a YYYY-MM-DD string; v-model:formatted is the display string (DD/MM/YYYY by default)."
    />
    <DocExample
      :component="DisabledDates"
      :source="DisabledDatesSrc"
      title="Blocked dates"
      since="0.13.0"
      description="disabled-date gets each day and returns true for the ones that can't be picked."
    />
    <DocExample
      :component="MonthYear"
      :source="MonthYearSrc"
      title="Month and year"
      since="0.15.0"
      description="Click the month or the year in the calendar heading to pick from a month grid or a scrolling year list, instead of paging one month at a time. A year opens the months of that year. Years, months and days outside min and max, and months with no day left by disabled-date, can't be picked. The arrow keys move in the grid and Esc goes back to the days."
    />
    <DocExample
      :component="Today"
      :source="TodaySrc"
      title="Today button"
      since="0.16.0"
      description="The calendar has a Today button under the days: it picks today and closes, even after you paged or jumped to a far-off month or year. It's disabled when min, max or disabled-date rule out today. Setting today-button to false hides it, today-label changes its text, and createJt({ defaults: { JtDatePicker: { todayButton: false } } }) hides it everywhere."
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
    <DocApiTable title="Props" :rows="apiProps" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/date-picker/Basic.vue';
import BasicSrc from '../../examples/date-picker/Basic.vue?raw';
import DisabledDates from '../../examples/date-picker/DisabledDates.vue';
import DisabledDatesSrc from '../../examples/date-picker/DisabledDates.vue?raw';
import MonthYear from '../../examples/date-picker/MonthYear.vue';
import MonthYearSrc from '../../examples/date-picker/MonthYear.vue?raw';
import Today from '../../examples/date-picker/Today.vue';
import TodaySrc from '../../examples/date-picker/Today.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'string | null',
    description: 'Primary value: YYYY-MM-DD (v-model).',
  },
  {
    name: 'formatted',
    type: 'string',
    description: 'Secondary value: formatted display (v-model:formatted).',
  },
  {
    name: 'displayFormat',
    type: 'string',
    default: "'DD/MM/YYYY'",
    description: 'Display format (date tokens, e.g. DD/MM/YYYY).',
  },
  { name: 'min', type: 'Date | string', description: 'Earliest selectable date.' },
  { name: 'max', type: 'Date | string', description: 'Latest selectable date.' },
  {
    name: 'disabledDate',
    type: '(date: Date) => boolean',
    since: '0.13.0',
    description: "Return true for a day that can't be picked, e.g. a weekend or a holiday.",
  },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button.' },
  {
    name: 'todayButton',
    type: 'boolean',
    default: 'true',
    since: '0.16.0',
    description: 'Show a Today button in the calendar. Set false to hide it.',
  },
  {
    name: 'todayLabel',
    type: 'string',
    default: "'Today'",
    since: '0.16.0',
    description: 'Text of the Today button.',
  },
  { name: 'rules', type: 'ValidationRule[]', description: 'Validation rules.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show a skeleton.' },
];
</script>
