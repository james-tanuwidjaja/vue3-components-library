<template>
  <div class="ex-view">
    <JtPageHeader title="Overview" subtitle="Sprint 24, 7 to 18 December" />

    <div class="ex-grid ex-grid--stats">
      <JtStatCard label="Open tasks" :value="open.length">
        <template #icon><i class="mdi mdi-checkbox-blank-circle-outline"></i></template>
        <template #footer>{{ points(open) }} points to go</template>
      </JtStatCard>
      <JtStatCard label="Done" :value="done.length" :trend="25" trend-label="vs last sprint">
        <template #icon><i class="mdi mdi-check"></i></template>
      </JtStatCard>
      <!-- More late tasks is worse: invert-trend turns the rise red. -->
      <JtStatCard
        label="Late"
        :value="late.length"
        :trend="100"
        invert-trend
        trend-label="vs last sprint"
      >
        <template #icon><i class="mdi mdi-alert-outline"></i></template>
      </JtStatCard>
      <JtStatCard
        label="Velocity"
        :value="VELOCITY[VELOCITY.length - 1]"
        :format="(value) => `${value} pts`"
        :trend="17.2"
        :sparkline="VELOCITY"
        sparkline-color="success"
      />
    </div>

    <div class="ex-grid ex-grid--wide">
      <JtCard title="Burndown" subtitle="Points left in the sprint">
        <JtChart
          type="line"
          :labels="BURNDOWN.days"
          :datasets="[
            { label: 'Left', data: BURNDOWN.left },
            { label: 'Plan', data: BURNDOWN.ideal, color: 'secondary' },
          ]"
          height="15rem"
          label="Sprint burndown"
        />
      </JtCard>
      <JtCard title="Work per person" subtitle="Open points">
        <JtChart
          type="bar"
          horizontal
          :labels="owners"
          :datasets="[
            { label: 'Points', data: owners.map((o) => points(open.filter((t) => t.owner === o))) },
          ]"
          :legend="false"
          height="15rem"
          label="Open points per person"
        />
      </JtCard>
    </div>

    <JtCard title="Activity" subtitle="Move a card on the board and come back">
      <JtTimeline :items="activity" group-by-day density="compact" label="Project activity" />
    </JtCard>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import {
  JtCard,
  JtChart,
  JtPageHeader,
  JtStatCard,
  JtTimeline,
} from '@james-tanuwidjaja/vue3-components';
import type { JtTimelineItem } from '@james-tanuwidjaja/vue3-components';

import { BURNDOWN, VELOCITY, isLate, type Task } from './data';

const props = defineProps<{ tasks: Task[]; activity: JtTimelineItem[] }>();

const open = computed(() => props.tasks.filter((t) => t.status !== 'done'));
const done = computed(() => props.tasks.filter((t) => t.status === 'done'));
const late = computed(() => props.tasks.filter(isLate));
const owners = computed(() => [...new Set(open.value.map((t) => t.owner))]);

const points = (tasks: Task[]): number => tasks.reduce((sum, t) => sum + t.points, 0);
</script>
