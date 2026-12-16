<template>
  <div class="ex-view">
    <JtPageHeader
      title="Pick and pack"
      :subtitle="`${orders.length} outbound orders from ${locationLabel(location)}`"
    />

    <JtCard>
      <div class="ex-row" style="justify-content: space-between">
        <span>Lines picked today</span>
        <strong>{{ pickedLines }} / {{ totalLines }}</strong>
      </div>
      <JtProgress
        :value="pickedLines"
        :max="totalLines"
        show-value
        label="Share of lines picked"
        style="margin-top: 0.5rem"
      />
    </JtCard>

    <p class="ex-muted">Select open orders to create a pick list, or packed orders to ship them.</p>

    <JtDataTable
      v-model:selected="selected"
      :columns="columns"
      :items="orders"
      :page-size="8"
      selectable
    >
      <template #bulk-actions="{ rows, clear }">
        <JtButton
          size="sm"
          variant="tonal"
          :disabled="!hasStatus(rows, 'open')"
          @click="createPickList(rows, clear)"
        >
          Create pick list
        </JtButton>
        <JtButton
          size="sm"
          variant="tonal"
          color="success"
          :disabled="!hasStatus(rows, 'packed')"
          @click="ship(rows, clear)"
        >
          Ship
        </JtButton>
      </template>
      <template #picked="{ row }">
        <div class="ex-row" style="gap: 0.5rem; flex-wrap: nowrap">
          <JtProgress
            :value="row.picked"
            :max="row.lines"
            size="sm"
            :color="row.picked === row.lines ? 'success' : 'primary'"
            :label="`${row.id} picked`"
            style="flex: 1; min-width: 4rem"
          />
          <span class="ex-muted">{{ row.picked }}/{{ row.lines }}</span>
        </div>
      </template>
      <template #status="{ value }">
        <JtStatusChip
          :label="PICK_META[value as PickStatus].label"
          :color="PICK_META[value as PickStatus].color"
          size="sm"
        />
      </template>
      <template #actions="{ row }">
        <JtButton
          v-if="row.status === 'picking'"
          size="sm"
          variant="text"
          @click="finishPicking(row)"
        >
          Packed
        </JtButton>
      </template>
    </JtDataTable>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtButton,
  JtCard,
  JtDataTable,
  JtPageHeader,
  JtProgress,
  JtStatusChip,
  confirm,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type { JtRowKey, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import {
  PICK_META,
  createPickOrders,
  delay,
  locationLabel,
  type PickOrder,
  type PickStatus,
} from './data';
import { useLocation } from './location';

const location = useLocation();
const orders = ref(createPickOrders(location.value));
const selected = ref<JtRowKey[]>([]);

const statusItems = Object.entries(PICK_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const columns: JtTableColumn<PickOrder>[] = [
  { key: 'id', label: 'Order', width: '7rem' },
  { key: 'destination', label: 'Destination' },
  { key: 'due', label: 'Due', type: 'date' },
  { key: 'picked', label: 'Picked', sortable: false, filterable: false, width: '10rem' },
  { key: 'status', label: 'Status', type: 'select', items: statusItems },
];

const totalLines = computed(() => orders.value.reduce((sum, o) => sum + o.lines, 0));
const pickedLines = computed(() => orders.value.reduce((sum, o) => sum + o.picked, 0));

const hasStatus = (rows: PickOrder[], status: PickStatus) => rows.some((r) => r.status === status);

function update(ids: Set<string>, change: (o: PickOrder) => Partial<PickOrder>): void {
  orders.value = orders.value.map((o) => (ids.has(o.id) ? { ...o, ...change(o) } : o));
}

function createPickList(rows: PickOrder[], clear: () => void): void {
  const open = rows.filter((r) => r.status === 'open');
  update(new Set(open.map((r) => r.id)), () => ({ status: 'picking' }));
  const lines = open.reduce((sum, r) => sum + r.lines, 0);
  notify.success(`${lines} lines from ${open.length} orders, sorted by bin.`, {
    title: 'Pick list created',
  });
  clear();
}

function finishPicking(row: PickOrder): void {
  update(new Set([row.id]), (o) => ({ picked: o.lines, status: 'packed' }));
}

async function ship(rows: PickOrder[], clear: () => void): Promise<void> {
  const packed = rows.filter((r) => r.status === 'packed');
  const ok = await confirm(`Hand ${packed.length} packed orders to the carrier?`, {
    title: 'Ship orders',
    confirmText: 'Ship',
    onConfirm: () => delay(700),
  });
  if (!ok) return;
  update(new Set(packed.map((r) => r.id)), () => ({ status: 'shipped' }));
  notify.success(`${packed.length} orders shipped.`);
  clear();
}
</script>
