<template>
  <div style="display: flex; flex-direction: column; gap: 0.75rem">
    <div class="doc-row">
      <JtSwitch v-model="hasData" label="Customers exist" />
      <span style="font-size: 0.8125rem; color: var(--color-jt-muted)">
        Type in a filter that matches nothing to see the &ldquo;no results&rdquo; state.
      </span>
    </div>

    <JtDataTable :columns="columns" :items="hasData ? customers : []" :page-size="5">
      <template #empty="{ filtered, clearFilters }">
        <JtEmptyState
          v-if="filtered"
          type="search"
          size="sm"
          title="No matching customers"
          description="No customer matches these filters."
        >
          <template #actions>
            <JtButton size="sm" variant="outlined" @click="clearFilters">Clear filters</JtButton>
          </template>
        </JtEmptyState>
        <JtEmptyState
          v-else
          size="sm"
          title="No customers yet"
          description="Add your first customer to start sending quotes."
        >
          <template #actions>
            <JtButton size="sm" @click="hasData = true">Add customer</JtButton>
          </template>
        </JtEmptyState>
      </template>
    </JtDataTable>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtDataTable, JtEmptyState, JtSwitch } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const hasData = ref(false);

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Customer', type: 'string' },
  { key: 'city', label: 'City', type: 'string' },
  { key: 'orders', label: 'Orders', type: 'number' },
];

const customers = [
  { id: 1, name: 'Acme Corp', city: 'Jakarta', orders: 12 },
  { id: 2, name: 'Globex', city: 'Surabaya', orders: 4 },
  { id: 3, name: 'Initech', city: 'Bandung', orders: 0 },
];
</script>
