<template>
  <DocPage
    eyebrow="Data"
    title="Chart"
    since="0.18.0"
    lead="Line, area, bar, pie and doughnut charts for dashboards, drawn by Chart.js in the theme's colors."
  >
    <p>
      <code>JtChart</code>
      is a thin wrapper around
      <a href="https://www.chartjs.org/" target="_blank" rel="noopener">Chart.js</a>
      : it sets the colors, fonts, grid and legend from the theme tokens (light and dark), sizes the
      chart to its container, and updates it when the data changes. Chart.js is an optional peer
      dependency, so apps that draw no charts don't install it. Install it, register what you use,
      and hand the
      <code>Chart</code>
      class to
      <code>createJt()</code>
      :
    </p>
    <DocCode :code="setupCode" lang="typescript" />
    <p>
      Pass
      <code>labels</code>
      and
      <code>datasets</code>
      . Series take the theme colors in turn, or a
      <code>color</code>
      of their own. For anything else, the
      <code>options</code>
      prop and a series'
      <code>options</code>
      are merged over the ones
      <code>JtChart</code>
      sets, and the component exposes the Chart.js instance as
      <code>chart</code>
      . The values are also in a table that only screen readers read.
    </p>

    <DocExample
      :component="Line"
      :source="LineSrc"
      title="Line, area and bar"
      description="Two series; the second picks the warning color. point-click gives the point under the pointer."
    />
    <DocExample
      :component="Bars"
      :source="BarsSrc"
      title="Stacked bars and a doughnut"
      description="stacked stacks the series; a doughnut colors each slice and shows its legend on the right."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events" :rows="apiEvents" />
    <DocApiTable title="JtChartDataset" :rows="apiDataset" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocCode from '../../components/DocCode.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Line from '../../examples/chart/Line.vue';
import LineSrc from '../../examples/chart/Line.vue?raw';
import Bars from '../../examples/chart/Bars.vue';
import BarsSrc from '../../examples/chart/Bars.vue?raw';

const setupCode = `// npm install chart.js
import { Chart, registerables } from 'chart.js';
import { createJt } from '@james-tanuwidjaja/vue3-components';

// Everything; or register only the controllers and scales you use, to keep the bundle small.
Chart.register(...registerables);

app.use(createJt({ chart: Chart }));`;

const apiProps: ApiRow[] = [
  {
    name: 'type',
    type: "'line' | 'area' | 'bar' | 'pie' | 'doughnut'",
    default: "'line'",
    description: 'area is a line filled down to the axis.',
  },
  {
    name: 'labels',
    type: '(string | number)[]',
    default: '[]',
    description: 'One label per point.',
  },
  { name: 'datasets', type: 'JtChartDataset[]', default: '[]', description: 'The series.' },
  {
    name: 'height',
    type: 'number | string',
    default: '300',
    description: 'Pixels or any CSS length.',
  },
  {
    name: 'legend',
    type: 'boolean',
    description: 'Shown for more than one series and for pie and doughnut charts unless set.',
  },
  {
    name: 'stacked',
    type: 'boolean',
    default: 'false',
    description: 'Stack bar, line or area series.',
  },
  { name: 'horizontal', type: 'boolean', default: 'false', description: 'Sideways bars.' },
  {
    name: 'label',
    type: 'string',
    description: 'Accessible name, also the caption of the hidden table.',
  },
  {
    name: 'options',
    type: 'Record<string, unknown>',
    description: 'Chart.js options merged over the ones JtChart sets.',
  },
  {
    name: 'library',
    type: 'Chart class',
    description: "Chart.js's Chart class, when you don't pass it to createJt({ chart }).",
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'point-click',
    type: '({ datasetIndex, index, label, value })',
    description: 'A point, bar or slice was clicked.',
  },
];

const apiDataset: ApiRow[] = [
  { name: 'label', type: 'string', description: 'Name in the legend and the tooltip.' },
  {
    name: 'data',
    type: '(number | null)[]',
    description: 'One value per label; null leaves a gap.',
  },
  {
    name: 'color',
    type: "'primary' | 'info' | ... | string",
    description: 'A theme color name, or a hex or rgb() color.',
  },
  {
    name: 'options',
    type: 'Record<string, unknown>',
    description:
      "Chart.js dataset options for this series, e.g. { type: 'line' } for a line over bars.",
  },
];
</script>
