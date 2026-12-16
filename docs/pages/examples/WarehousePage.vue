<template>
  <ExampleApp
    title="Warehouse"
    lead="Warehouse management for three sites, switched from the header: receive deliveries by scanning items, watch stock levels per bin, run a stock count from a CSV, pick and ship orders, plan transfers and browse the movement log. Mock data; nothing leaves your browser."
    :app="App"
    folder="warehouse"
    :sources="sources"
    :snippets="['ReceivingView.vue', 'MovementsView.vue']"
  >
    <template #gaps>
      <ul>
        <li>
          <strong>Zones, aisles and bins:</strong>
          there is no tree component yet (
          <code>JtTreeView</code>
          is on the
          <RouterLink to="/roadmap">roadmap</RouterLink>
          ). Stock levels open each row to show its bins; chained selects (zone, then aisle, then
          bin) work for picking a location.
        </li>
        <li>
          <strong>Barcode scanning:</strong>
          USB and Bluetooth scanners type like a keyboard and press Enter, so a focused
          <code>JtTextField</code>
          that handles Enter is enough (Receiving, step 2). Camera scanning needs a third-party
          library; the demo simulates scans. A dedicated
          <code>JtScanField</code>
          is on the roadmap.
        </li>
        <li>
          <strong>Movement timeline:</strong>
          the log is a list.
          <code>JtTimeline</code>
          , for the history of one item or order, is on the roadmap.
        </li>
        <li>
          <strong>Not covered:</strong>
          charts of stock over time (see
          <code>JtChart</code>
          on the roadmap), drag-and-drop between bins, and printing labels or pick lists. Use a
          drag-and-drop library and print CSS for those.
        </li>
      </ul>
    </template>
  </ExampleApp>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import ExampleApp from './ExampleApp.vue';
import { rawFiles } from './components.util';
import App from '../../examples/warehouse/App.vue';

const sources = rawFiles(
  import.meta.glob('../../examples/warehouse/*.{vue,ts}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
</script>
