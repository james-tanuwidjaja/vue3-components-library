<template>
  <!-- A whole app in one component. In your own app, mount <JtDialogProvider /> and
       <JtToastProvider /> once beside the layout; this docs site already does. -->
  <JtLayout v-model:collapsed="collapsed" expand-on-hover fixed-footer :mobile-breakpoint="1200">
    <template #header>
      <JtHeader>
        <template #brand>
          <span class="ex-brand">
            <i class="mdi mdi-warehouse" aria-hidden="true"></i>
            <span class="ex-brand__name">Warehouse</span>
          </span>
        </template>
        <template #submark>
          <span class="ex-brand"><i class="mdi mdi-warehouse" aria-hidden="true"></i></span>
        </template>
        <template #actions>
          <!-- No visible label in the header: aria-label names it for screen readers. -->
          <JtSelect
            v-model="location"
            :items="WAREHOUSES"
            aria-label="Warehouse location"
            density="compact"
            class="ex-location"
          />
        </template>
      </JtHeader>
    </template>

    <template #sidebar>
      <JtSidebar :items="menu" @select="view = $event.key as View" />
    </template>

    <!-- Keyed by location: switching it starts the view again with that location's data. -->
    <ReceivingView v-if="view === 'receiving'" :key="`receiving-${location}`" />
    <StockView v-else-if="view === 'stock'" :key="`stock-${location}`" v-model:rows="stock" />
    <StockCountView v-else-if="view === 'count'" :key="`count-${location}`" />
    <PickPackView v-else-if="view === 'pick'" :key="`pick-${location}`" />
    <TransfersView v-else-if="view === 'transfers'" :key="`transfers-${location}`" />
    <MovementsView v-else />

    <template #footer>
      <JtFooter>
        <div class="ex-row" style="justify-content: space-between">
          <span>Warehouse &middot; mock data</span>
          <span>Today is {{ TODAY }}</span>
        </div>
      </JtFooter>
    </template>
  </JtLayout>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue';

import {
  JtFooter,
  JtHeader,
  JtLayout,
  JtSelect,
  JtSidebar,
} from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem } from '@james-tanuwidjaja/vue3-components';

import MovementsView from './MovementsView.vue';
import PickPackView from './PickPackView.vue';
import ReceivingView from './ReceivingView.vue';
import StockCountView from './StockCountView.vue';
import StockView from './StockView.vue';
import TransfersView from './TransfersView.vue';
import { TODAY, WAREHOUSES, createStock, type LocationId, type StockRow } from './data';
import { LOCATION_KEY } from './location';

type View = 'receiving' | 'stock' | 'count' | 'pick' | 'transfers' | 'movements';

const collapsed = ref(false);
// Views switch through local state, not the router, so the app fits in one docs page. In your
// app, give each view a route and pass RouterLink and the current path to JtSidebar instead.
const view = ref<View>('receiving');

// The location picked in the header. Every view reads it; a real app would keep it in the
// signed-in user's session or a store.
const location = ref<LocationId>('main');
provide(LOCATION_KEY, location);

// Each location's stock, kept while you switch, so edits made at one location stay there.
const stockByLocation = ref<Record<LocationId, StockRow[]>>({
  main: createStock('main'),
  north: createStock('north'),
  store: createStock('store'),
});
const stock = computed<StockRow[]>({
  get: () => stockByLocation.value[location.value],
  set: (rows) => (stockByLocation.value[location.value] = rows),
});

const menu = computed<JtMenuItem[]>(() =>
  (
    [
      { type: 'title', label: 'Inbound' },
      { key: 'receiving', label: 'Receiving', icon: 'mdi mdi-truck-delivery-outline' },
      { type: 'title', label: 'Inventory' },
      { key: 'stock', label: 'Stock levels', icon: 'mdi mdi-package-variant-closed' },
      { key: 'count', label: 'Stock count', icon: 'mdi mdi-clipboard-check-outline' },
      { key: 'transfers', label: 'Transfers', icon: 'mdi mdi-swap-horizontal' },
      { key: 'movements', label: 'Movement log', icon: 'mdi mdi-history' },
      { type: 'title', label: 'Outbound' },
      { key: 'pick', label: 'Pick and pack', icon: 'mdi mdi-cart-arrow-right' },
    ] as JtMenuItem[]
  ).map((item) => (item.key ? { ...item, active: item.key === view.value } : item)),
);
</script>
