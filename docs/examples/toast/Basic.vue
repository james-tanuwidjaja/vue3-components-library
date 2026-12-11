<template>
  <div class="doc-row">
    <!-- <JtToastProvider /> is mounted once in this site's App.vue -->
    <JtButton variant="outlined" @click="notify('Draft saved')">Neutral</JtButton>
    <JtButton color="success" @click="notify.success('Order #1042 was saved.')">Success</JtButton>
    <JtButton color="info" @click="notify.info('A new version is available.')">Info</JtButton>
    <JtButton color="warning" @click="notify.warning('Your session ends in 5 minutes.')">
      Warning
    </JtButton>
    <JtButton color="danger" @click="showError">Error</JtButton>
  </div>
</template>

<script setup lang="ts">
import { JtButton, notify } from '@james-tanuwidjaja/vue3-components';

function showError(): void {
  notify.error('Check your connection and try again.', {
    title: "Couldn't connect",
    duration: 0,
  });
}
</script>
