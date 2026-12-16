<template>
  <ExampleApp
    title="HR portal"
    lead="An HR team's portal: the employee directory with profiles, leave requests and approvals, a step-by-step onboarding form, timesheets and shifts, the monthly payroll run, and a company news feed. Mock data; nothing leaves your browser."
    :app="App"
    folder="hr-portal"
    :sources="sources"
    :snippets="['OnboardingView.vue', 'PayrollView.vue']"
  >
    <template #gaps>
      <ul>
        <li>
          <strong>Departments and reporting lines:</strong>
          an org chart or department tree needs
          <code>JtTreeView</code>
          (on the
          <RouterLink to="/roadmap">roadmap</RouterLink>
          ); the directory shows the department as a filterable column instead.
        </li>
        <li>
          <strong>Team calendar:</strong>
          who is off when is a list of requests, not a month view.
          <code>JtCalendarView</code>
          is on the roadmap.
        </li>
        <li>
          <strong>Approval history:</strong>
          the steps a leave request or payroll run went through wait for
          <code>JtTimeline</code>
          , on the roadmap.
        </li>
        <li>
          <strong>Access rights:</strong>
          giving a new hire their systems by moving them between two lists waits for
          <code>JtTransferList</code>
          ; onboarding uses a checkbox group for equipment.
        </li>
      </ul>
    </template>
  </ExampleApp>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import ExampleApp from './ExampleApp.vue';
import { rawFiles } from './components.util';
import App from '../../examples/hr-portal/App.vue';

const sources = rawFiles(
  import.meta.glob('../../examples/hr-portal/*.{vue,ts}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
</script>
