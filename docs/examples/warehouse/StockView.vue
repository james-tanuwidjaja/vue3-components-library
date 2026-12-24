<template>
  <div class="ex-view">
    <JtPageHeader
      title="Stock levels"
      :subtitle="`${locationLabel(location)}: ${lowCount} items need reordering`"
    />

    <div class="ex-split">
      <JtCard title="Locations" padding="sm">
        <JtTreeView
          v-model="place"
          v-model:expanded="expanded"
          :items="places"
          selection-mode="single"
          label="Zones, aisles and bins"
        >
          <template #append="{ item }">
            <span class="ex-muted">{{ item.qty }}</span>
          </template>
        </JtTreeView>
      </JtCard>

      <JtSmartTable
        :items="shown"
        :columns="columns"
        :save="save"
        :addable="false"
        :deletable="false"
        :page-size="10"
        @update:items="merge"
      >
        <template #status="{ row }">
          <JtStatusChip
            :label="STOCK_META[stockStatus(row)].label"
            :color="STOCK_META[stockStatus(row)].color"
            size="sm"
            dot
          />
        </template>
        <template #expanded="{ row }">
          <div class="ex-bins">
            <div v-for="bin in row.bins" :key="bin.bin" class="ex-bin">
              <span class="ex-muted">Bin {{ bin.bin }}</span>
              <strong>{{ bin.qty }}</strong>
            </div>
          </div>
          <JtChart
            type="line"
            :labels="WEEKS"
            :datasets="[
              { label: 'On hand', data: stockHistory(row) },
              { label: 'Reorder at', data: WEEKS.map(() => row.reorderAt), color: 'warning' },
            ]"
            height="11rem"
            :label="`${row.name}: stock per week`"
            style="max-width: 30rem; margin-top: 0.75rem"
          />
        </template>
      </JtSmartTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtCard,
  JtChart,
  JtPageHeader,
  JtSmartTable,
  JtStatusChip,
  JtTreeView,
  min,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import {
  STOCK_META,
  WEEKS,
  binTree,
  delay,
  locationLabel,
  stockHistory,
  stockStatus,
  type StockRow,
} from './data';
import { useLocation } from './location';

const location = useLocation();

const rows = defineModel<StockRow[]>('rows', { required: true });

const lowCount = computed(() => rows.value.filter((r) => stockStatus(r) !== 'ok').length);

// A click in the tree shows what lies in that zone, aisle or bin.
const places = computed(() => binTree(rows.value));
const place = ref('all');
const expanded = ref(['all', 'A']);
const shown = computed(() =>
  place.value === 'all'
    ? rows.value
    : rows.value.filter((row) => row.bins.some((b) => b.bin.startsWith(place.value))),
);

// The table holds only the rows shown: put the changed ones back among the others.
function merge(changed: StockRow[]): void {
  rows.value = rows.value.map((row) => changed.find((c) => c.id === row.id) ?? row);
}

// Row rules: a count can't go below zero, checked before the row saves.
const columns: JtTableColumn<StockRow>[] = [
  { key: 'sku', label: 'SKU', width: '7rem', editable: false },
  { key: 'name', label: 'Item', editable: false },
  {
    key: 'qty',
    label: 'On hand',
    type: 'number',
    rules: [min(0, "Stock can't go below 0")],
  },
  { key: 'reorderAt', label: 'Reorder at', type: 'number', rules: [min(0)] },
  { key: 'status', label: 'Status', editable: false, sortable: false, filterable: false },
];

// Stands in for a stock adjustment on your API. The difference is booked on the first bin.
async function save(row: StockRow, { original }: { original: StockRow | null }) {
  await delay(500);
  const diff = row.qty - (original?.qty ?? row.qty);
  const bins = row.bins.map((bin, i) => (i === 0 ? { ...bin, qty: bin.qty + diff } : bin));
  if (diff !== 0) notify(`${row.sku}: adjusted by ${diff > 0 ? '+' : ''}${diff}.`);
  return { ...row, bins };
}
</script>

<style scoped>
.ex-bins {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.ex-bin {
  display: flex;
  flex-direction: column;
  min-width: 8rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-jt-border);
  border-radius: var(--radius-jt);
}
</style>
