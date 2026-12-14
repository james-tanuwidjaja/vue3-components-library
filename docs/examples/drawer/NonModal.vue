<template>
  <JtDataTable :columns="columns" :items="rows" :pagination="false" :filterable="false">
    <template #actions="{ row }">
      <JtButton size="sm" variant="text" @click="view(row)">View</JtButton>
    </template>
  </JtDataTable>

  <JtDrawer
    v-model:open="show"
    :title="selected?.name"
    :modal="false"
    width="22rem"
    @close="selected = null"
  >
    <JtDescriptionList v-if="selected" :items="items" :data="selected" :columns="1" />
  </JtDrawer>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import {
  JtButton,
  JtDataTable,
  JtDescriptionList,
  JtDrawer,
} from '@james-tanuwidjaja/vue3-components';
import type { JtDescriptionItem, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

interface Person {
  id: number;
  name: string;
  role: string;
  team: string;
  active: boolean;
}

const rows: Person[] = [
  { id: 1, name: 'Alice Moreau', role: 'Admin', team: 'Finance', active: true },
  { id: 2, name: 'Bob Tanaka', role: 'Viewer', team: 'Sales', active: false },
  { id: 3, name: 'Carol Diaz', role: 'Editor', team: 'Support', active: true },
];

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'team', label: 'Team' },
];

const items: JtDescriptionItem[] = [
  { key: 'role', label: 'Role' },
  { key: 'team', label: 'Team' },
  { key: 'active', label: 'Active', type: 'boolean' },
];

const show = ref(false);
const selected = ref<Person | null>(null);

// The page stays usable, so another View switches the drawer to that person.
function view(person: Person): void {
  selected.value = person;
  show.value = true;
}
</script>
