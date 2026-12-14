<template>
  <JtDataTable :columns="columns" :items="rows" :pagination="false" :filterable="false">
    <template #owner="{ value }">
      <span class="doc-row" style="gap: 0.5rem; flex-wrap: nowrap">
        <JtAvatar :name="value" size="sm" />
        {{ value }}
      </span>
    </template>
    <template #team="{ value }">
      <JtAvatarGroup :items="value" :max="3" size="xs" label="Team" />
    </template>
  </JtDataTable>
</template>

<script setup lang="ts">
import { JtAvatar, JtAvatarGroup, JtDataTable } from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

const columns: JtTableColumn[] = [
  { key: 'project', label: 'Project' },
  { key: 'owner', label: 'Owner' },
  { key: 'team', label: 'Team', sortable: false, filterable: false },
];

const rows = [
  {
    project: 'Billing revamp',
    owner: 'Alice Moreau',
    team: [{ name: 'Bob Tanaka' }, { name: 'Carol Diaz' }],
  },
  {
    project: 'Mobile app',
    owner: 'Dan Okafor',
    team: [
      { name: 'Eve Lindqvist' },
      { name: 'Frank Hu' },
      { name: 'Alice Moreau' },
      { name: 'Carol Diaz' },
      { name: 'Gina Rossi' },
    ],
  },
];
</script>
