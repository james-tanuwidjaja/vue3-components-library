<template>
  <div class="ex-view">
    <JtPageHeader title="Employees" :subtitle="`${employees.length} people`">
      <template #actions>
        <JtButton @click="emit('add')">
          <template #prepend>
            <i class="mdi mdi-account-plus-outline" aria-hidden="true"></i>
          </template>
          Add employee
        </JtButton>
      </template>
    </JtPageHeader>

    <div class="ex-split">
      <JtCard title="Departments" padding="sm">
        <JtTreeView
          v-model="place"
          v-model:expanded="expanded"
          :items="tree"
          selection-mode="single"
          label="Departments and job titles"
        >
          <template #append="{ item }">
            <span class="ex-muted">{{ item.count }}</span>
          </template>
        </JtTreeView>
      </JtCard>
      <JtDataTable :columns="columns" :items="shown" :page-size="8" column-toggle>
        <template #name="{ row }">
          <div class="ex-person">
            <JtAvatar :name="row.name" size="sm" />
            <div style="min-width: 0">
              <div>{{ row.name }}</div>
              <div class="ex-muted">{{ row.email }}</div>
            </div>
          </div>
        </template>
        <template #status="{ value }">
          <JtStatusChip
            :label="STATUS_META[value as EmployeeStatus].label"
            :color="STATUS_META[value as EmployeeStatus].color"
            size="sm"
            dot
          />
        </template>
        <template #actions="{ row }">
          <JtButton size="sm" variant="text" @click="open(row)">Profile</JtButton>
        </template>
      </JtDataTable>
    </div>

    <JtDrawer v-model:open="drawerOpen" title="Employee profile">
      <template v-if="selected">
        <div class="ex-person" style="margin-bottom: 1.25rem">
          <JtAvatar :name="selected.name" size="lg" />
          <div>
            <div style="font-weight: 600; font-size: 1.0625rem">{{ selected.name }}</div>
            <div class="ex-muted">{{ selected.title }} &middot; {{ selected.department }}</div>
          </div>
        </div>
        <JtDescriptionList :items="details" :data="selected" :columns="2" divided>
          <template #item-status="{ value }">
            <JtStatusChip
              :label="STATUS_META[value as EmployeeStatus].label"
              :color="STATUS_META[value as EmployeeStatus].color"
              size="sm"
            />
          </template>
        </JtDescriptionList>
      </template>
      <template #footer="{ close }">
        <JtButton variant="text" color="secondary" @click="close">Close</JtButton>
      </template>
    </JtDrawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtAvatar,
  JtButton,
  JtCard,
  JtDataTable,
  JtDescriptionList,
  JtDrawer,
  JtPageHeader,
  JtStatusChip,
  JtTreeView,
} from '@james-tanuwidjaja/vue3-components';
import type { JtDescriptionItem, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import {
  DEPARTMENTS,
  MONEY,
  STATUS_META,
  departmentTree,
  type Employee,
  type EmployeeStatus,
} from './data';

const props = defineProps<{ employees: Employee[] }>();
const emit = defineEmits<{ add: [] }>();

// A click in the tree filters the table: the company, a department, or a job title in one.
const tree = computed(() => departmentTree(props.employees));
const place = ref('all');
const expanded = ref(['all']);
const shown = computed(() => {
  if (place.value === 'all') return props.employees;
  const [department, title] = place.value.split('/');
  return props.employees.filter(
    (e) => e.department === department && (!title || e.title === title),
  );
});

const statusItems = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const columns: JtTableColumn<Employee>[] = [
  { key: 'name', label: 'Name' },
  { key: 'department', label: 'Department', type: 'select', items: DEPARTMENTS },
  { key: 'title', label: 'Job title' },
  { key: 'startDate', label: 'Started', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', items: statusItems },
];

const details: JtDescriptionItem<Employee>[] = [
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'manager', label: 'Manager' },
  { key: 'location', label: 'Location' },
  { key: 'type', label: 'Contract' },
  { key: 'startDate', label: 'Start date', type: 'date' },
  { key: 'salary', label: 'Monthly salary', type: 'money', money: MONEY },
  { key: 'status', label: 'Status' },
];

const drawerOpen = ref(false);
const selected = ref<Employee | null>(null);

function open(employee: Employee): void {
  selected.value = employee;
  drawerOpen.value = true;
}
</script>
