<template>
  <ExampleApp
    title="Project tracker"
    lead="One project of a product team: an overview with charts and activity, a sprint board with saved filters, a backlog to put in order, a calendar of tasks and milestones, and settings. Mock data; nothing leaves your browser."
    :app="App"
    folder="project-tracker"
    :sources="sources"
    :snippets="['BoardView.vue', 'BacklogView.vue', 'SettingsView.vue']"
  />
</template>

<script setup lang="ts">
import ExampleApp from './ExampleApp.vue';
import { rawFiles } from './components.util';
import App from '../../examples/project-tracker/App.vue';

const sources = rawFiles(
  import.meta.glob('../../examples/project-tracker/*.{vue,ts}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
</script>
