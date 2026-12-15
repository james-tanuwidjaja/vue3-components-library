<template>
  <DocPage
    eyebrow="Feedback"
    title="Progress"
    since="0.14.0"
    lead="A bar or ring that shows how far a long task has got."
  >
    <p>
      <code>JtProgress</code>
      fills up to
      <code>value</code>
      out of
      <code>max</code>
      (100 by default). Leave
      <code>value</code>
      out while the length isn't known, and the bar or ring moves on its own.
      <code>variant="circular"</code>
      draws a ring instead of a bar. Give it a
      <code>label</code>
      so screen readers can say what is in progress. For a plain loading indicator, use
      <RouterLink to="/components/spinner">Spinner</RouterLink>
      .
    </p>

    <DocExample
      :component="Linear"
      :source="LinearSrc"
      title="Linear"
      description="show-value prints the percentage. The last bar has no value, so it moves on its own."
    />
    <DocExample
      :component="Circular"
      :source="CircularSrc"
      title="Circular"
      description="Sizes, colors, the percentage inside the ring, and your own text through the default slot."
    />
    <DocExample
      :component="Task"
      :source="TaskSrc"
      title="A long task"
      description="Count files rather than percent with value, max and the default slot."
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

import Linear from '../../examples/progress/Linear.vue';
import LinearSrc from '../../examples/progress/Linear.vue?raw';
import Circular from '../../examples/progress/Circular.vue';
import CircularSrc from '../../examples/progress/Circular.vue?raw';
import Task from '../../examples/progress/Task.vue';
import TaskSrc from '../../examples/progress/Task.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'value',
    type: 'number | null',
    description: 'Progress from 0 to max. Leave it out while the length isn\u2019t known.',
  },
  { name: 'max', type: 'number', default: '100', description: 'The value that means done.' },
  {
    name: 'variant',
    type: "'linear' | 'circular'",
    default: "'linear'",
    description: 'A bar or a ring.',
  },
  {
    name: 'color',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'",
    default: "'primary'",
    description: 'Semantic color.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | number",
    default: "'md'",
    description:
      'Bar thickness (2, 4 or 8 px) or ring diameter (32, 48 or 64 px), or a number of pixels.',
  },
  {
    name: 'show-value',
    type: 'boolean',
    default: 'false',
    description: 'Show the percentage beside the bar or inside the ring.',
  },
  {
    name: 'label',
    type: 'string',
    description: "What screen readers call it, e.g. 'Uploading invoices'.",
  },
];

const apiSlots: ApiRow[] = [
  {
    name: '#default',
    type: '{ value, max, percent }',
    description: 'Replaces the percentage, e.g. with 3 of 10 files. Shows even without show-value.',
  },
];
</script>
