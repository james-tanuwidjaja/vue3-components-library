<template>
  <!-- A whole app in one component. In your own app, mount <JtDialogProvider /> and
       <JtToastProvider /> once beside the layout; this docs site already does. -->
  <JtLayout v-model:collapsed="collapsed" expand-on-hover fixed-footer :mobile-breakpoint="1200">
    <template #header>
      <JtHeader>
        <template #brand>
          <span class="ex-brand">
            <i class="mdi mdi-clipboard-list-outline" aria-hidden="true"></i>
            {{ projectName }}
          </span>
        </template>
        <template #submark>
          <span class="ex-brand">
            <i class="mdi mdi-clipboard-list-outline" aria-hidden="true"></i>
          </span>
        </template>
        <template #actions>
          <JtAvatarGroup :items="team" :max="4" size="sm" label="Project team" />
        </template>
      </JtHeader>
    </template>

    <template #sidebar>
      <JtSidebar :items="menu" @select="view = $event.key as View" />
    </template>

    <OverviewView v-if="view === 'overview'" :tasks="tasks" :activity="activity" />
    <BoardView v-else-if="view === 'board'" v-model:tasks="tasks" @moved="logMove" @open="open" />
    <BacklogView v-else-if="view === 'backlog'" v-model:tasks="tasks" @open="open" />
    <CalendarView v-else-if="view === 'calendar'" :tasks="tasks" @open="open" />
    <SettingsView v-else v-model:name="projectName" v-model:members="members" />

    <template #footer>
      <JtFooter>
        <div class="ex-row" style="justify-content: space-between">
          <span>Project tracker &middot; mock data</span>
          <span>Today is {{ TODAY }}</span>
        </div>
      </JtFooter>
    </template>
  </JtLayout>

  <JtDrawer v-model:open="drawerOpen" :title="selected?.key ?? ''">
    <template v-if="selected">
      <h3 style="margin: 0 0 1rem; font-size: 1.0625rem; font-weight: 600">{{ selected.title }}</h3>
      <JtDescriptionList :items="details" :data="selected" :columns="2">
        <template #item-status>
          <JtStatusChip
            :label="statusLabel(selected.status)"
            :color="statusColor(selected.status)"
            size="sm"
            dot
          />
        </template>
        <template #item-owner>
          <span class="ex-person">
            <JtAvatar :name="selected.owner" size="xs" />
            {{ selected.owner }}
          </span>
        </template>
      </JtDescriptionList>
    </template>
  </JtDrawer>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtAvatar,
  JtAvatarGroup,
  JtDescriptionList,
  JtDrawer,
  JtFooter,
  JtHeader,
  JtLayout,
  JtSidebar,
  JtStatusChip,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtDescriptionItem,
  JtKanbanMoveEvent,
  JtMenuItem,
} from '@james-tanuwidjaja/vue3-components';

import BacklogView from './BacklogView.vue';
import BoardView from './BoardView.vue';
import CalendarView from './CalendarView.vue';
import OverviewView from './OverviewView.vue';
import SettingsView from './SettingsView.vue';
import {
  ME,
  TODAY,
  createActivity,
  createTasks,
  people,
  statusColor,
  statusLabel,
  type Task,
} from './data';

type View = 'overview' | 'board' | 'backlog' | 'calendar' | 'settings';

const collapsed = ref(false);
// Views switch through local state, not the router, so the app fits in one docs page. In your
// app, give each view a route and pass RouterLink and the current path to JtSidebar instead.
const view = ref<View>('overview');

// The app's "database": loaded once, shared by the views.
const projectName = ref('Checkout 2.0');
const tasks = ref(createTasks());
const activity = ref(createActivity());
const members = ref([1, 2, 3, 4, 5, 6]);
const team = computed(() => people.filter((p) => members.value.includes(p.id)));

let nextId = 100;
function logMove({ item, from, to }: JtKanbanMoveEvent): void {
  if (from === to) return;
  const entry = {
    id: nextId++,
    title: `${ME.name.split(' ')[0]} moved ${item.key} to ${statusLabel(to)}`,
    date: `${TODAY}T11:00`,
    color: statusColor(item.status),
  };
  activity.value = [entry, ...activity.value];
}

// ---- Task details, opened from every view -----------------------------------------------------

const drawerOpen = ref(false);
const selectedId = ref<number | null>(null);
const selected = computed(() => tasks.value.find((t) => t.id === selectedId.value));
const details: JtDescriptionItem<Task>[] = [
  { key: 'status', label: 'Status' },
  { key: 'type', label: 'Type' },
  { key: 'owner', label: 'Owner' },
  { key: 'points', label: 'Points', type: 'number' },
  { key: 'start', label: 'Start', type: 'date' },
  { key: 'due', label: 'Due', type: 'date' },
];

function open(id: number): void {
  selectedId.value = id;
  drawerOpen.value = true;
}

const menu = computed<JtMenuItem[]>(() =>
  (
    [
      { key: 'overview', label: 'Overview', icon: 'mdi mdi-view-dashboard-outline' },
      { key: 'board', label: 'Board', icon: 'mdi mdi-view-column-outline' },
      { key: 'backlog', label: 'Backlog', icon: 'mdi mdi-format-list-numbered' },
      { key: 'calendar', label: 'Calendar', icon: 'mdi mdi-calendar-month-outline' },
      { key: 'settings', label: 'Settings', icon: 'mdi mdi-cog-outline' },
    ] as JtMenuItem[]
  ).map((item) => ({ ...item, active: item.key === view.value })),
);
</script>
