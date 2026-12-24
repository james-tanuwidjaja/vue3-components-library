<template>
  <div class="ex-view">
    <JtPageHeader title="Board" subtitle="Work goes through review before it is done" />

    <JtFilterBar v-model="values" v-model:saved="saved" :filters="filters" label="Task filters" />

    <JtKanban
      :model-value="shown"
      :columns="COLUMNS"
      :can-move="canMove"
      empty-text="No tasks"
      label="Sprint board"
      @update:model-value="update"
      @move="emit('moved', $event)"
    >
      <template #card="{ item }">
        <div class="ex-row" style="justify-content: space-between">
          <JtStatusChip :label="item.type" :color="TYPE_COLORS[item.type as TaskType]" size="sm" />
          <span class="ex-muted">{{ item.points }} pts</span>
        </div>
        <button type="button" class="ex-link-btn board-title" @click="emit('open', item.id)">
          {{ item.title }}
        </button>
        <div class="ex-row" style="justify-content: space-between">
          <span class="ex-muted" :class="{ 'board-late': isLate(item) }">
            <i class="mdi mdi-calendar-outline" aria-hidden="true"></i>
            {{ item.due.slice(5) }}
            <template v-if="isLate(item)">late</template>
          </span>
          <JtAvatar :name="item.owner" size="xs" />
        </div>
      </template>
    </JtKanban>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtAvatar,
  JtFilterBar,
  JtKanban,
  JtPageHeader,
  JtStatusChip,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtFilterField,
  JtFilterValues,
  JtKanbanMoveEvent,
  JtSavedFilter,
} from '@james-tanuwidjaja/vue3-components';

import {
  COLUMNS,
  TASK_TYPES,
  TYPE_COLORS,
  isLate,
  mergeShown,
  people,
  type Task,
  type TaskType,
} from './data';

const tasks = defineModel<Task[]>('tasks', { required: true });
const emit = defineEmits<{ moved: [event: JtKanbanMoveEvent]; open: [id: number] }>();

const filters: JtFilterField[] = [
  { key: 'text', label: 'Search', placeholder: 'Title or key' },
  { key: 'type', label: 'Type', type: 'select', items: TASK_TYPES, placeholder: 'All types' },
  {
    key: 'owners',
    label: 'Owner',
    type: 'select',
    items: people,
    itemValue: 'name',
    itemLabel: 'name',
    multiple: true,
    placeholder: 'Everyone',
  },
  { key: 'late', label: 'Late only', type: 'boolean', width: '8rem' },
];

const values = ref<JtFilterValues>({});
const saved = ref<JtSavedFilter[]>([
  { name: 'Late bugs', values: { type: 'Bug', late: true } },
  { name: 'Frontend', values: { owners: ['Mei Kato', 'Lucia Ferrand'] } },
]);

const shown = computed(() => {
  const { text, type, owners, late } = values.value;
  return tasks.value.filter(
    (task) =>
      (!text || `${task.key} ${task.title}`.toLowerCase().includes(text.toLowerCase())) &&
      (!type || task.type === type) &&
      (!owners || owners.includes(task.owner)) &&
      (!late || isLate(task)),
  );
});

// The board only knows the cards it shows: put them back among the filtered-out ones.
function update(next: Task[]): void {
  tasks.value = mergeShown(tasks.value, shown.value, next);
}

// Nothing is done without a review: the Done column refuses cards from the others.
const canMove = (_task: Task, from: string | number, to: string | number): boolean =>
  to !== 'done' || from === 'review';
</script>

<style scoped>
.board-title {
  color: var(--color-jt-on-surface);
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
}
.board-late {
  color: var(--color-jt-danger);
}
</style>
