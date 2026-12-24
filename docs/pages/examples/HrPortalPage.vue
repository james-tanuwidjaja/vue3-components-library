<template>
  <ExampleApp
    title="HR portal"
    lead="An HR team's portal: the employee directory by department, leave requests with a team calendar and approval history, a step-by-step onboarding form with system access, timesheets and shifts, the monthly payroll run, and a company news feed. Mock data; nothing leaves your browser."
    :app="App"
    folder="hr-portal"
    :sources="sources"
    :snippets="['LeaveView.vue', 'OnboardingView.vue', 'PayrollView.vue']"
  ></ExampleApp>
</template>

<script setup lang="ts">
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
