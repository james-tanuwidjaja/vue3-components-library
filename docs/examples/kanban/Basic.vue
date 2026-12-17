<template>
  <div class="kanban-demo">
    <JtKanban v-model="tasks" :columns="columns" label="Sprint board" @move="onMove">
      <template #card="{ item }">
        <div class="kanban-demo__labels">
          <JtStatusChip v-for="tag in item.labels" :key="tag" :color="tagColors[tag]" size="sm">
            {{ tag }}
          </JtStatusChip>
        </div>
        <span class="kanban-demo__title">{{ item.title }}</span>
        <div class="kanban-demo__meta">
          <code>{{ item.key }}</code>
          <span :class="{ 'kanban-demo__late': item.late }">
            <i class="mdi mdi-calendar-outline" aria-hidden="true" />
            {{ item.due }}
          </span>
          <JtAvatar :name="item.owner" size="sm" />
        </div>
      </template>
    </JtKanban>
    <p class="kanban-demo__log">{{ log }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  JtAvatar,
  JtKanban,
  JtStatusChip,
  type JtKanbanColumn,
  type JtKanbanMoveEvent,
} from '@james-tanuwidjaja/vue3-components';

const columns: JtKanbanColumn[] = [
  { value: 'todo', title: 'To do', color: 'secondary' },
  { value: 'doing', title: 'In progress', color: 'primary', limit: 3 },
  { value: 'review', title: 'Review', color: 'warning', limit: 2 },
  { value: 'done', title: 'Done', color: 'success' },
];

const tagColors: Record<string, 'danger' | 'info' | 'secondary'> = {
  Bug: 'danger',
  Feature: 'info',
  Docs: 'secondary',
};

// One flat array, as it comes from an API: each task's `status` says its column.
const tasks = ref([
  {
    id: 141,
    key: 'JT-141',
    title: 'Sticky footer row for the table',
    status: 'todo',
    labels: ['Feature'],
    due: 'Dec 20',
    owner: 'Ana Lima',
  },
  {
    id: 142,
    key: 'JT-142',
    title: 'Date picker skips a month after Feb 29',
    status: 'todo',
    labels: ['Bug'],
    due: 'Dec 16',
    late: true,
    owner: 'Mei Kato',
  },
  {
    id: 143,
    key: 'JT-143',
    title: 'Document the theming tokens',
    status: 'todo',
    labels: ['Docs'],
    due: 'Jan 8',
    owner: 'Ravi Shah',
  },
  {
    id: 138,
    key: 'JT-138',
    title: 'Server-side filters for the smart table',
    status: 'doing',
    labels: ['Feature'],
    due: 'Dec 19',
    owner: 'Dana Novak',
  },
  {
    id: 139,
    key: 'JT-139',
    title: 'Focus returns to the trigger after nested dialogs',
    status: 'doing',
    labels: ['Bug', 'Docs'],
    due: 'Dec 18',
    owner: 'Ana Lima',
  },
  {
    id: 136,
    key: 'JT-136',
    title: 'Upgrade Vite and Vitest',
    status: 'review',
    labels: ['Docs'],
    due: 'Dec 22',
    owner: 'Ravi Shah',
  },
  {
    id: 131,
    key: 'JT-131',
    title: 'CSV import modes',
    status: 'done',
    labels: ['Feature'],
    due: 'Dec 12',
    owner: 'Mei Kato',
  },
]);

const log = ref('Drag a card, or focus one and press Space, then the arrow keys.');

// Save one row: only the moved task's status (and its position) changed.
function onMove({ item, from, to, index }: JtKanbanMoveEvent): void {
  log.value = `${item.key}: ${from} \u2192 ${to}, position ${index + 1}. PATCH /tasks/${item.id} { status: '${to}' }`;
}
</script>

<style scoped>
.kanban-demo__labels {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.kanban-demo__title {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;
}
.kanban-demo__meta {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-size: 0.75rem;
  color: var(--color-jt-muted);
}
.kanban-demo__meta > :last-child {
  margin-left: auto;
}
.kanban-demo__late {
  color: var(--color-jt-danger);
}
.kanban-demo__log {
  margin: 0.75rem 0 0;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
