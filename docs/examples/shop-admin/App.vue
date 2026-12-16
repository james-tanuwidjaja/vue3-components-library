<template>
  <!-- A whole app in one component. In your own app, mount <JtDialogProvider /> and
       <JtToastProvider /> once beside the layout; this docs site already does. -->
  <JtLayout v-model:collapsed="collapsed" expand-on-hover fixed-footer :mobile-breakpoint="1200">
    <template #header>
      <JtHeader>
        <template #brand>
          <span class="ex-brand">
            <i class="mdi mdi-storefront-outline" aria-hidden="true"></i>
            Shop admin
          </span>
        </template>
        <template #submark>
          <span class="ex-brand">
            <i class="mdi mdi-storefront-outline" aria-hidden="true"></i>
          </span>
        </template>
        <template #actions>
          <JtTooltip :text="`${pendingCount} orders waiting to ship`">
            <JtButton variant="text" color="secondary" size="sm" @click="view = 'orders'">
              <JtBadge
                :content="pendingCount"
                color="danger"
                size="sm"
                :label="`${pendingCount} pending orders`"
              >
                <i class="mdi mdi-bell-outline" style="font-size: 1.25rem" aria-hidden="true"></i>
              </JtBadge>
            </JtButton>
          </JtTooltip>
          <JtAvatar name="Hana Leclair" size="sm" />
        </template>
      </JtHeader>
    </template>

    <template #sidebar>
      <JtSidebar :items="menu" @select="view = $event.key as View" />
    </template>

    <DashboardView v-if="view === 'dashboard'" :products="products" @navigate="view = $event" />
    <OrdersView v-else-if="view === 'orders'" v-model:orders="orders" />
    <ProductsView v-else v-model:products="products" />

    <template #footer>
      <JtFooter>
        <div class="ex-row" style="justify-content: space-between">
          <span>Demo store &middot; mock data</span>
          <span>Today is {{ TODAY }}</span>
        </div>
      </JtFooter>
    </template>
  </JtLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtAvatar,
  JtBadge,
  JtButton,
  JtFooter,
  JtHeader,
  JtLayout,
  JtSidebar,
  JtTooltip,
} from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem } from '@james-tanuwidjaja/vue3-components';

import DashboardView from './DashboardView.vue';
import OrdersView from './OrdersView.vue';
import ProductsView from './ProductsView.vue';
import { TODAY, createOrders, createProducts } from './data';

type View = 'dashboard' | 'orders' | 'products';

const collapsed = ref(false);
// Views switch through local state, not the router, so the app fits in one docs page. In your
// app, give each view a route and pass RouterLink and the current path to JtSidebar instead.
const view = ref<View>('dashboard');

// The app's "database": loaded once, shared by the views.
const products = ref(createProducts());
const orders = ref(createOrders());

const pendingCount = computed(() => orders.value.filter((o) => o.status === 'pending').length);

const menu = computed<JtMenuItem[]>(() =>
  (
    [
      { key: 'dashboard', label: 'Dashboard', icon: 'mdi mdi-view-dashboard-outline' },
      { key: 'orders', label: 'Orders', icon: 'mdi mdi-receipt-text-outline' },
      { key: 'products', label: 'Products', icon: 'mdi mdi-tag-multiple-outline' },
    ] as JtMenuItem[]
  ).map((item) => ({ ...item, active: item.key === view.value })),
);
</script>
