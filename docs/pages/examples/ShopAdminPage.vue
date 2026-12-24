<template>
  <ExampleApp
    title="Shop admin"
    lead="The back office of a small online shop: a dashboard with trends and charts, orders by status with saved filters, history and refunds, and a product catalog with bulk edits and a New product form. Mock data; nothing leaves your browser."
    :app="App"
    folder="shop-admin"
    :sources="sources"
    :snippets="['OrdersView.vue', 'NewProductDialog.vue']"
  >
    <template #gaps>
      <ul>
        <li>
          <strong>Opening a row:</strong>
          <code>JtDataTable</code>
          has no row click event (a click on a row opens its
          <code>#expanded</code>
          details), so the order number is a button that opens the drawer, and the row menu has View
          details.
        </li>
      </ul>
    </template>
  </ExampleApp>
</template>

<script setup lang="ts">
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
