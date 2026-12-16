<template>
  <!-- A whole app in one component. In your own app, mount <JtDialogProvider /> and
       <JtToastProvider /> once beside the layout; this docs site already does. -->
  <JtLayout v-model:collapsed="collapsed" expand-on-hover fixed-footer :mobile-breakpoint="1200">
    <template #header>
      <JtHeader>
        <template #brand>
          <span class="ex-brand">
            <i class="mdi mdi-warehouse" aria-hidden="true"></i>
            Warehouse
          </span>
        </template>
        <template #submark>
          <span class="ex-brand"><i class="mdi mdi-warehouse" aria-hidden="true"></i></span>
        </template>
        <template #actions>
          <JtTooltip text="Signed in at the main warehouse, dock 2">
            <span class="ex-muted" tabindex="0">Main &middot; Dock 2</span>
          </JtTooltip>
        </template>
      </JtHeader>
    </template>

    <template #sidebar>
      <JtSidebar :items="menu" @select="view = $event.key as View" />
    </template>

    <ReceivingView v-if="view === 'receiving'" />
    <StockView v-else-if="view === 'stock'" v-model:rows="stock" />
    <StockCountView v-else-if="view === 'count'" />
    <PickPackView v-else-if="view === 'pick'" />
    <TransfersView v-else-if="view === 'transfers'" />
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
import { computed, ref } from 'vue';

import {
  JtFooter,
  JtHeader,
  JtLayout,
  JtSidebar,
  JtTooltip,
} from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem } from '@james-tanuwidjaja/vue3-components';

import MovementsView from './MovementsView.vue';
import PickPackView from './PickPackView.vue';
import ReceivingView from './ReceivingView.vue';
import StockCountView from './StockCountView.vue';
import StockView from './StockView.vue';
import TransfersView from './TransfersView.vue';
import { TODAY, createStock } from './data';

type View = 'receiving' | 'stock' | 'count' | 'pick' | 'transfers' | 'movements';

const collapsed = ref(false);
// Views switch through local state, not the router, so the app fits in one docs page. In your
// app, give each view a route and pass RouterLink and the current path to JtSidebar instead.
const view = ref<View>('receiving');

const stock = ref(createStock());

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
