<template>
  <ExampleApp
    title="Shop admin"
    lead="The back office of a small online shop: a dashboard, orders by status with filters and refunds, and a product catalog with bulk edits and a New product form. Mock data; nothing leaves your browser."
    :app="App"
    folder="shop-admin"
    :sources="sources"
    :snippets="['OrdersView.vue', 'NewProductDialog.vue']"
  >
    <template #gaps>
      <ul>
        <li>
          <strong>Stat cards with trends:</strong>
          the dashboard tiles are a
          <code>JtCard</code>
          with a number and a tooltip.
          <code>JtStatCard</code>
          , with a trend, is on the
          <RouterLink to="/roadmap">roadmap</RouterLink>
          .
        </li>
        <li>
          <strong>Charts:</strong>
          there is no chart component; the monthly target is a
          <code>JtProgress</code>
          . A themed
          <code>JtChart</code>
          wrapper is on the roadmap; until then, use a charting library with the theme tokens.
        </li>
        <li>
          <strong>Filter bar:</strong>
          the order filters are fields in a grid inside a card.
          <code>JtFilterBar</code>
          , with saved filters, is on the roadmap.
        </li>
        <li>
          <strong>Opening a row:</strong>
          <code>JtDataTable</code>
          has no row click event (a click on a row opens its
          <code>#expanded</code>
          details), so the order number is a button that opens the drawer, and the row menu has View
          details.
        </li>
        <li>
          <strong>Order history:</strong>
          a timeline of what happened to an order (placed, paid, shipped) waits for
          <code>JtTimeline</code>
          , on the roadmap.
        </li>
      </ul>
    </template>
  </ExampleApp>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import ExampleApp from './ExampleApp.vue';
import { rawFiles } from './components.util';
import App from '../../examples/shop-admin/App.vue';

const sources = rawFiles(
  import.meta.glob('../../examples/shop-admin/*.{vue,ts}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
</script>
