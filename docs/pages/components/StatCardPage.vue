<template>
  <DocPage
    eyebrow="Data"
    title="Stat Card"
    since="0.18.0"
    lead="A number with a label, a trend and a small line of its history, for dashboards."
  >
    <p>
      Give a
      <code>label</code>
      and a
      <code>value</code>
      . Numbers use the separators from
      <code>createJt({ locale: { money } })</code>
      :
      <code>format</code>
      is
      <code>number</code>
      ,
      <code>money</code>
      (with the currency symbol),
      <code>percent</code>
      or your own function.
      <code>trend</code>
      is the change in percent, shown with an arrow, green for a rise and red for a fall;
      <code>invert-trend</code>
      swaps them for numbers where less is better.
      <code>sparkline</code>
      draws the history as a small line, without a chart library. For a full chart, use
      <RouterLink to="/components/chart">Chart</RouterLink>
      .
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Dashboard row"
      description="Money, a count, a percentage where less is better, and your own format. The #icon slot sits next to the label."
    />
    <DocExample
      :component="Loading"
      :source="LoadingSrc"
      title="While numbers load"
      description="loading shows skeletons in place of the number and the trend."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Slots" :rows="apiSlots" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/stat-card/Basic.vue';
import BasicSrc from '../../examples/stat-card/Basic.vue?raw';
import Loading from '../../examples/stat-card/Loading.vue';
import LoadingSrc from '../../examples/stat-card/Loading.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'label', type: 'string', description: 'What the number is.' },
  {
    name: 'value',
    type: 'number | string | null',
    description: 'The number. A string shows as it is.',
  },
  {
    name: 'format',
    type: "'number' | 'money' | 'percent' | (value) => string",
    default: "'number'",
    description: 'How a number is shown.',
  },
  {
    name: 'precision',
    type: 'number',
    description: 'Decimal places: 0 for number, 1 for percent, the createJt() setting for money.',
  },
  { name: 'trend', type: 'number', description: 'Change in percent, e.g. 12.5 or -3.' },
  {
    name: 'trendLabel',
    type: 'string',
    description: 'Text after the trend, e.g. "vs last month".',
  },
  {
    name: 'invertTrend',
    type: 'boolean',
    default: 'false',
    description: 'A rise is bad and a fall is good.',
  },
  {
    name: 'sparkline',
    type: 'number[]',
    description: 'History under the number, oldest first (two or more values).',
  },
  {
    name: 'sparklineColor',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'",
    default: "'primary'",
    description: 'Color of the sparkline.',
  },
  {
    name: 'variant',
    type: "'outlined' | 'elevated' | 'flat'",
    default: "'outlined'",
    description: 'Border, shadow or neither, as for Card.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Skeletons while the number loads.',
  },
];

const apiSlots: ApiRow[] = [
  { name: '#label', type: '', description: 'Replaces the label.' },
  { name: '#icon', type: '', description: 'An icon next to the label.' },
  { name: '#value', type: '{ formatted }', description: 'Replaces the number.' },
  { name: '#footer', type: '', description: 'A line under a rule at the bottom.' },
];
</script>
