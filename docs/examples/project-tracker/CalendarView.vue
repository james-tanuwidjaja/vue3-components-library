<template>
  <div class="ex-view">
    <JtPageHeader title="Calendar" subtitle="Tasks from start to due date, and the milestones" />

    <JtCalendarView
      v-model:month="month"
      :events="events"
      :week-starts-on="1"
      label="Project calendar"
      @event-click="onEvent"
    >
      <template #actions>
        <JtSwitch v-model="showDone" label="Show done" />
      </template>
    </JtCalendarView>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { JtCalendarView, JtPageHeader, JtSwitch } from '@james-tanuwidjaja/vue3-components';
import type { JtCalendarEvent } from '@james-tanuwidjaja/vue3-components';

import { MILESTONES, TODAY, isLate, statusColor, type Task } from './data';

const props = defineProps<{ tasks: Task[] }>();
const emit = defineEmits<{ open: [id: number] }>();

const month = ref(TODAY.slice(0, 7));
const showDone = ref(true);

const events = computed<JtCalendarEvent[]>(() => [
  ...MILESTONES,
  ...props.tasks
    .filter((task) => showDone.value || task.status !== 'done')
    .map((task) => ({
      id: task.id,
      title: task.title,
      start: task.start,
      end: task.due,
      color: isLate(task) ? 'danger' : statusColor(task.status),
    })),
]);

function onEvent({ id }: JtCalendarEvent): void {
  // Milestones have text ids and no details.
  if (typeof id === 'number') emit('open', id);
}
</script>
