<template>
  <div class="ex-view">
    <JtPageHeader
      title="Stock levels"
      :subtitle="`${locationLabel(location)}: ${lowCount} items need reordering`"
    />

    <p class="ex-note">
      <i class="mdi mdi-information-outline" aria-hidden="true"></i>
      Zones, aisles and bins are a hierarchy. Until a tree component lands (JtTreeView is on the
      roadmap), each row opens to show its bins.
    </p>

    <JtSmartTable
      v-model:items="rows"
      :columns="columns"
      :save="save"
      :addable="false"
      :deletable="false"
      :page-size="10"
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
      </template>
    </JtSmartTable>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import {
  JtPageHeader,
  JtSmartTable,
  JtStatusChip,
  min,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import { STOCK_META, ZONES, delay, locationLabel, stockStatus, type StockRow } from './data';
import { useLocation } from './location';

const location = useLocation();

const rows = defineModel<StockRow[]>('rows', { required: true });

const lowCount = computed(() => rows.value.filter((r) => stockStatus(r) !== 'ok').length);

// Row rules: a count can't go below zero, checked before the row saves.
const columns: JtTableColumn<StockRow>[] = [
  { key: 'sku', label: 'SKU', width: '7rem', editable: false },
  { key: 'name', label: 'Item', editable: false },
  { key: 'zone', label: 'Zone', type: 'select', items: ZONES, editable: false, width: '6rem' },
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
