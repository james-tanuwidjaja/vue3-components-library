<template>
  <ExampleApp
    title="Warehouse"
    lead="Warehouse management for three sites, switched from the header: receive deliveries by scanning items, watch stock levels by zone, aisle and bin, run a stock count from a CSV, pick and ship orders, plan transfers and browse the movement log and the history of each item. Mock data; nothing leaves your browser."
    :app="App"
    folder="warehouse"
    :sources="sources"
    :snippets="['ReceivingView.vue', 'MovementsView.vue']"
  >
    <template #gaps>
      <ul>
        <li>
          <strong>Camera scanning:</strong>
          <code>JtScanField</code>
          takes scanners that type like a keyboard. Reading a barcode with the camera needs a
          third-party library; the demo has buttons that simulate scans.
        </li>
        <li>
          <strong>Not covered:</strong>
          printing labels or pick lists. Use print CSS for those.
        </li>
      </ul>
    </template>
  </ExampleApp>
</template>

<script setup lang="ts">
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
