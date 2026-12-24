<template>
  <div class="ex-view">
    <JtPageHeader title="Orders" :subtitle="`${filtered.length} orders match the filters`" />

    <!-- Saved filters stay in this view; in your app, keep them per user in your API. -->
    <JtCard padding="sm">
      <JtFilterBar v-model="values" v-model:saved="saved" :filters="FILTERS" label="Order filters">
        <template #filter-customerId="{ filter, value, update }">
          <JtAutocomplete
            :model-value="value"
            :search="searchCustomers"
            :initial-items="customers"
            item-value="id"
            item-label="name"
            :label="filter.label"
            placeholder="Search customers&hellip;"
            clearable
            density="compact"
            @update:model-value="update"
          />
        </template>
      </JtFilterBar>
    </JtCard>

    <JtTabs v-model="status" label="Order status">
      <template #tab="{ panel }">
        {{ panel.title }}
        <JtBadge
          :content="counts[panel.value as Tab]"
          :color="panel.value === 'pending' ? 'warning' : 'neutral'"
          size="sm"
          show-zero
        />
      </template>

      <JtTabPanel v-for="tab in tabs" :key="tab.value" :value="tab.value" :title="tab.label">
        <!-- One table at a time: the active tab's. -->
        <template v-if="status === tab.value">
          <JtDataTable
            :columns="columns"
            :items="rows"
            :loading="loading"
            server
            :pagination="false"
            :filterable="false"
            @update:options="onSort"
          >
            <template #id="{ row }">
              <button type="button" class="ex-link-btn" @click="open(row)">{{ row.id }}</button>
            </template>
            <template #status="{ value }">
              <JtStatusChip
                :label="STATUS_META[value as OrderStatus].label"
                :color="STATUS_META[value as OrderStatus].color"
                size="sm"
                dot
              />
            </template>
            <template #actions="{ row }">
              <JtActionMenu
                size="sm"
                :label="`Actions for order ${row.id}`"
                placement="bottom-end"
                @select="onAction($event.value as string, row)"
              >
                <JtActionMenuItem value="view" label="View details" icon="mdi mdi-eye-outline" />
                <JtActionMenuItem
                  value="ship"
                  label="Mark as shipped"
                  icon="mdi mdi-truck-outline"
                  :disabled="row.status !== 'pending'"
                />
                <JtActionMenuItem divider />
                <JtActionMenuItem
                  value="refund"
                  label="Refund"
                  icon="mdi mdi-cash-refund"
                  color="danger"
                  :disabled="row.status === 'refunded'"
                />
              </JtActionMenu>
            </template>
            <template #empty>
              <JtEmptyState
                type="search"
                size="sm"
                title="No orders"
                description="Nothing matches these filters."
              >
                <template #actions>
                  <JtButton size="sm" variant="tonal" @click="clearFilters">Clear filters</JtButton>
                </template>
              </JtEmptyState>
            </template>
          </JtDataTable>

          <JtPagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :total="total"
            :page-size-options="[5, 10, 20]"
            :disabled="loading"
            style="margin-top: 0.75rem"
          />
        </template>
      </JtTabPanel>
    </JtTabs>

    <JtDrawer v-model:open="drawerOpen" :title="selected ? `Order ${selected.id}` : ''">
      <template v-if="selected">
        <JtDescriptionList :items="details" :data="selected" :columns="2">
          <template #item-status="{ value }">
            <JtStatusChip
              :label="STATUS_META[value as OrderStatus].label"
              :color="STATUS_META[value as OrderStatus].color"
              size="sm"
            />
          </template>
        </JtDescriptionList>

        <h3 style="margin: 1.5rem 0 0.25rem; font-size: 0.9375rem">Items</h3>
        <ul class="ex-list">
          <li v-for="line in selected.lines" :key="line.product">
            <span>{{ line.qty }} &times; {{ line.product }}</span>
            <span>{{ usd(line.qty * line.price) }}</span>
          </li>
        </ul>

        <h3 style="margin: 1.5rem 0 0.75rem; font-size: 0.9375rem">History</h3>
        <JtTimeline :items="orderHistory(selected)" density="compact" label="Order history" />
      </template>

      <template #footer="{ close }">
        <JtButton variant="text" color="secondary" @click="close">Close</JtButton>
        <JtButton
          color="danger"
          variant="tonal"
          :disabled="selected?.status === 'refunded'"
          @click="selected && refund(selected)"
        >
          Refund
        </JtButton>
      </template>
    </JtDrawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import {
  JtActionMenu,
  JtActionMenuItem,
  JtAutocomplete,
  JtBadge,
  JtButton,
  JtCard,
  JtDataTable,
  JtDescriptionList,
  JtDrawer,
  JtEmptyState,
  JtFilterBar,
  JtPageHeader,
  JtPagination,
  JtStatusChip,
  JtTabPanel,
  JtTabs,
  JtTimeline,
  confirm,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtDescriptionItem,
  JtFilterField,
  JtFilterValues,
  JtSavedFilter,
  JtTableColumn,
  JtTableOptions,
} from '@james-tanuwidjaja/vue3-components';

import {
  CHANNELS,
  MONEY,
  STATUS_META,
  day,
  delay,
  fetchOrders,
  filterOrders,
  orderHistory,
  customers,
  searchCustomers,
  usd,
  type Order,
  type OrderFilters,
  type OrderStatus,
} from './data';

type Tab = OrderStatus | 'all';

const orders = defineModel<Order[]>('orders', { required: true });

const tabs: { value: Tab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'refunded', label: 'Refunded' },
];

const columns: JtTableColumn<Order>[] = [
  { key: 'id', label: 'Order', width: '6rem' },
  { key: 'customer', label: 'Customer' },
  { key: 'placed', label: 'Placed', type: 'date' },
  { key: 'channel', label: 'Channel', type: 'select', items: CHANNELS },
  { key: 'total', label: 'Total', type: 'money', money: MONEY },
  { key: 'status', label: 'Status', sortable: false },
];

const details: JtDescriptionItem<Order>[] = [
  { key: 'customer', label: 'Customer' },
  { key: 'email', label: 'Email' },
  { key: 'placed', label: 'Placed', type: 'date' },
  { key: 'channel', label: 'Channel', type: 'select', items: CHANNELS },
  { key: 'shipTo', label: 'Ship to' },
  { key: 'status', label: 'Status' },
  { key: 'total', label: 'Total', type: 'money', money: MONEY },
  { key: 'note', label: 'Note' },
];

// ---- Query state: filters, tab, sort and page ----------------------------------------------

const FILTERS: JtFilterField[] = [
  { key: 'range', label: 'Placed', type: 'date-range', width: '16rem' },
  {
    key: 'channel',
    label: 'Channel',
    type: 'select',
    items: CHANNELS,
    placeholder: 'All channels',
  },
  { key: 'customerId', label: 'Customer' },
];
const values = ref<JtFilterValues>({});
const saved = ref<JtSavedFilter[]>([
  { name: 'Marketplace', values: { channel: 'marketplace' } },
  { name: 'Web, last 7 days', values: { channel: 'web', range: { start: day(-6), end: day(0) } } },
]);
const filters = computed<OrderFilters>(() => ({
  range: values.value.range ?? null,
  channel: values.value.channel ?? null,
  customerId: values.value.customerId ?? null,
}));
const status = ref<Tab>('all');
const sort = ref<JtTableOptions['sort']>({ key: null, direction: null });
const page = ref(1);
const pageSize = ref(10);

// Badge counts follow the filters, so each tab says what you'll find in it.
const filtered = computed(() => filterOrders(orders.value, filters.value));
const counts = computed(() => {
  const result: Record<Tab, number> = {
    all: filtered.value.length,
    pending: 0,
    shipped: 0,
    delivered: 0,
    refunded: 0,
  };
  for (const order of filtered.value) result[order.status]++;
  return result;
});

// The table runs in server mode: it only reports sorting; filtering and paging happen in the
// fake API, as they would on your server.
function onSort(options: JtTableOptions): void {
  sort.value = options.sort;
}

function clearFilters(): void {
  values.value = {};
}

watch([filters, status], () => (page.value = 1));

// ---- Loading -------------------------------------------------------------------------------

const rows = ref<Order[]>([]);
const total = ref(0);
const loading = ref(false);
let request = 0;

async function load(): Promise<void> {
  const id = ++request;
  loading.value = true;
  const result = await fetchOrders(orders.value, {
    ...filters.value,
    status: status.value,
    sortKey: sort.value.key,
    sortDir: sort.value.direction,
    page: page.value,
    pageSize: pageSize.value,
  });
  // A newer request started while this one was on its way: drop this answer.
  if (id !== request) return;
  rows.value = result.rows;
  total.value = result.total;
  loading.value = false;
}

watch([filters, status, sort, page, pageSize, orders], load, { immediate: true, deep: true });

// ---- Details and actions -------------------------------------------------------------------

const drawerOpen = ref(false);
const selectedId = ref<string | null>(null);
const selected = computed(() => orders.value.find((o) => o.id === selectedId.value) ?? null);

function open(order: Order): void {
  selectedId.value = order.id;
  drawerOpen.value = true;
}

function setStatus(id: string, next: OrderStatus): void {
  orders.value = orders.value.map((o) => (o.id === id ? { ...o, status: next } : o));
}

async function refund(order: Order): Promise<void> {
  const done = await confirm.danger(
    `${usd(order.total)} goes back to ${order.customer}. This can't be undone.`,
    {
      title: `Refund order ${order.id}?`,
      confirmText: 'Refund',
      // The dialog shows a spinner until the "payment provider" answers.
      onConfirm: () => delay(900),
    },
  );
  if (!done) return;
  setStatus(order.id, 'refunded');
  notify.success(`${usd(order.total)} refunded to ${order.customer}.`, {
    title: `Order ${order.id} refunded`,
  });
}

function onAction(action: string, order: Order): void {
  if (action === 'view') open(order);
  else if (action === 'refund') refund(order);
  else if (action === 'ship') {
    setStatus(order.id, 'shipped');
    notify.info(`Order ${order.id} is marked as shipped.`);
  }
}
</script>
