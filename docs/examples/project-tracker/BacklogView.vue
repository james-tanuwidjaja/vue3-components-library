<template>
  <div class="ex-view">
    <JtPageHeader
      title="Backlog"
      subtitle="Drag the most important work to the top; the next sprint fills from there"
    />

    <JtCard>
      <div class="ex-row" style="justify-content: space-between">
        <span>Next sprint</span>
        <strong>{{ planned }} / {{ CAPACITY }} points</strong>
      </div>
      <JtProgress
        :value="planned"
        :max="CAPACITY"
        label="Planned points"
        style="margin-top: 0.5rem"
      />
    </JtCard>

    <JtSortableList v-model="backlog" item-title="title" label="Backlog, most important first">
      <template #item="{ item, index }">
        <div class="ex-row">
          <span class="ex-muted" style="width: 1.25rem">{{ index + 1 }}</span>
          <div style="flex: 1 1 9rem; min-width: 0">
            <button
              type="button"
              class="ex-link-btn"
              style="text-align: left"
              @click="emit('open', item.id)"
            >
              {{ item.title }}
            </button>
            <div class="ex-muted">{{ item.key }} &middot; {{ item.type }}</div>
          </div>
          <JtStatusChip
            v-if="inSprint.has(item.id)"
            label="Next sprint"
            color="success"
            size="sm"
          />
          <span class="ex-muted" style="white-space: nowrap">{{ item.points }} pts</span>
          <JtAvatar :name="item.owner" size="xs" />
        </div>
      </template>
    </JtSortableList>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import {
  JtAvatar,
  JtCard,
  JtPageHeader,
  JtProgress,
  JtSortableList,
  JtStatusChip,
} from '@james-tanuwidjaja/vue3-components';

import { mergeShown, type Task } from './data';

const CAPACITY = 20;

const tasks = defineModel<Task[]>('tasks', { required: true });
const emit = defineEmits<{ open: [id: number] }>();

// The backlog is the To do column of the board, so both show the same order.
const backlog = computed<Task[]>({
  get: () => tasks.value.filter((t) => t.status === 'todo'),
  set: (next) => (tasks.value = mergeShown(tasks.value, backlog.value, next)),
});

/** From the top, the tasks that fit in the next sprint. */
const inSprint = computed(() => {
  const ids = new Set<number>();
  let sum = 0;
  for (const task of backlog.value) {
    if (sum + task.points > CAPACITY) break;
    sum += task.points;
    ids.add(task.id);
  }
  return ids;
});

const planned = computed(() =>
  backlog.value.filter((t) => inSprint.value.has(t.id)).reduce((sum, t) => sum + t.points, 0),
);
</script>
