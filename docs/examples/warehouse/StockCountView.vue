<template>
  <div class="ex-view">
    <JtPageHeader
      title="Stock count"
      :subtitle="`${locationLabel(location)}, zones A and B, cycle count for December`"
    />

    <JtCard>
      <div class="ex-row" style="justify-content: space-between">
        <span>{{ counted }} of {{ rows.length }} bins counted</span>
        <span class="ex-muted">{{ differences }} with a difference</span>
      </div>
      <JtProgress
        :value="counted"
        :max="rows.length"
        :color="counted === rows.length ? 'success' : 'primary'"
        label="Bins counted"
        style="margin-top: 0.5rem"
      />
    </JtCard>

    <p class="ex-muted">
      Type counts in the table, or Export CSV, fill in the &ldquo;counted&rdquo; column on a tablet
      or in a spreadsheet, and import it back. Nothing is booked until you Save all.
    </p>

    <JtSmartTable
      ref="table"
      v-model:items="rows"
      :columns="columns"
      :save-all="saveAll"
      :addable="false"
      :deletable="false"
      batch
      importable
      import-mode="update"
      exportable
      export-filename="stock-count.csv"
      :page-size="10"
    >
      <template #difference="{ row }">
        <JtStatusChip
          v-if="row.counted !== null && row.counted !== row.expected"
          :label="`${row.counted - row.expected > 0 ? '+' : ''}${row.counted - row.expected}`"
          color="warning"
          size="sm"
        />
        <span v-else-if="row.counted !== null" class="ex-muted">Matches</span>
      </template>
    </JtSmartTable>

    <JtActionBar align="between" label="Count actions">
      <span class="ex-muted">
        {{
          unsaved ? 'Save your changes before posting' : 'Posting books the differences into stock'
        }}
      </span>
      <JtButton :disabled="unsaved || counted < rows.length || posted" @click="post">
        {{ posted ? 'Posted' : 'Post count' }}
      </JtButton>
    </JtActionBar>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';

import {
  JtActionBar,
  JtButton,
  JtCard,
  JtPageHeader,
  JtProgress,
  JtSmartTable,
  JtStatusChip,
  confirm,
  min,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type { JtSmartTableChanges, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import { createCount, delay, locationLabel, type CountRow } from './data';
import { useLocation } from './location';

const location = useLocation();
const rows = ref(createCount(location.value));
const table = useTemplateRef<InstanceType<typeof JtSmartTable>>('table');
const posted = ref(false);

const columns: JtTableColumn<CountRow>[] = [
  { key: 'bin', label: 'Bin', editable: false, width: '7rem' },
  { key: 'sku', label: 'SKU', editable: false, width: '7rem' },
  { key: 'name', label: 'Item', editable: false },
  { key: 'expected', label: 'Expected', type: 'number', editable: false },
  { key: 'counted', label: 'Counted', type: 'number', rules: [min(0, "Can't be below 0")] },
  { key: 'difference', label: 'Difference', editable: false, sortable: false, filterable: false },
];

const counted = computed(() => rows.value.filter((r) => r.counted !== null).length);
const differences = computed(
  () => rows.value.filter((r) => r.counted !== null && r.counted !== r.expected).length,
);
const unsaved = computed(() => table.value?.hasUnsavedChanges ?? false);

async function saveAll(changes: JtSmartTableChanges<CountRow>) {
  await delay(600);
  notify.success(`${changes.updated.length} counts saved.`);
}

async function post(): Promise<void> {
  const ok = await confirm(`Book ${differences.value} differences into stock?`, {
    title: 'Post the count',
    confirmText: 'Post count',
    onConfirm: () => delay(800),
  });
  if (!ok) return;
  posted.value = true;
  notify.success('Stock levels for zones A and B are updated.', { title: 'Count posted' });
}
</script>
