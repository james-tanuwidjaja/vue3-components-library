<template>
  <!-- A whole app in one component. In your own app, mount <JtDialogProvider /> and
       <JtToastProvider /> once beside the layout; this docs site already does. -->
  <JtLayout v-model:collapsed="collapsed" expand-on-hover fixed-footer :mobile-breakpoint="1200">
    <template #header>
      <JtHeader>
        <template #brand>
          <span class="ex-brand">
            <i class="mdi mdi-account-group-outline" aria-hidden="true"></i>
            HR portal
          </span>
        </template>
        <template #submark>
          <span class="ex-brand">
            <i class="mdi mdi-account-group-outline" aria-hidden="true"></i>
          </span>
        </template>
        <template #actions>
          <JtTooltip :text="`${ME.name}, ${ME.title}`">
            <JtAvatar :name="ME.name" size="sm" tabindex="0" />
          </JtTooltip>
        </template>
      </JtHeader>
    </template>

    <template #sidebar>
      <JtSidebar :items="menu" @select="view = $event.key as View" />
    </template>

    <EmployeesView v-if="view === 'employees'" :employees="employees" @add="view = 'onboarding'" />
    <LeaveView v-else-if="view === 'leave'" />
    <OnboardingView v-else-if="view === 'onboarding'" @hired="onHired" />
    <TimesheetsView v-else-if="view === 'timesheets'" :employees="employees" />
    <PayrollView v-else-if="view === 'payroll'" v-model:rows="payroll" />
    <AnnouncementsView v-else />

    <template #footer>
      <JtFooter>
        <div class="ex-row" style="justify-content: space-between">
          <span>HR portal &middot; mock data</span>
          <span>Today is {{ TODAY }}</span>
        </div>
      </JtFooter>
    </template>
  </JtLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  JtAvatar,
  JtFooter,
  JtHeader,
  JtLayout,
  JtSidebar,
  JtTooltip,
} from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem } from '@james-tanuwidjaja/vue3-components';

import AnnouncementsView from './AnnouncementsView.vue';
import EmployeesView from './EmployeesView.vue';
import LeaveView from './LeaveView.vue';
import OnboardingView from './OnboardingView.vue';
import PayrollView from './PayrollView.vue';
import TimesheetsView from './TimesheetsView.vue';
import { ME, TODAY, createEmployees, createPayroll, type Employee } from './data';

type View = 'employees' | 'leave' | 'onboarding' | 'timesheets' | 'payroll' | 'announcements';

const collapsed = ref(false);
// Views switch through local state, not the router, so the app fits in one docs page. In your
// app, give each view a route and pass RouterLink and the current path to JtSidebar instead.
const view = ref<View>('employees');

const employees = ref(createEmployees());
const payroll = ref(createPayroll(employees.value));

function onHired(employee: Omit<Employee, 'id'>): void {
  employees.value = [...employees.value, { ...employee, id: employees.value.length + 1 }];
}

const menu = computed<JtMenuItem[]>(() =>
  (
    [
      { type: 'title', label: 'People' },
      { key: 'employees', label: 'Employees', icon: 'mdi mdi-badge-account-horizontal-outline' },
      { key: 'onboarding', label: 'Onboarding', icon: 'mdi mdi-account-plus-outline' },
      { key: 'announcements', label: 'Announcements', icon: 'mdi mdi-bullhorn-outline' },
      { type: 'title', label: 'Time and pay' },
      { key: 'leave', label: 'Leave', icon: 'mdi mdi-palm-tree' },
      { key: 'timesheets', label: 'Timesheets', icon: 'mdi mdi-clock-outline' },
      { key: 'payroll', label: 'Payroll', icon: 'mdi mdi-cash-multiple' },
    ] as JtMenuItem[]
  ).map((item) => (item.key ? { ...item, active: item.key === view.value } : item)),
);
</script>
