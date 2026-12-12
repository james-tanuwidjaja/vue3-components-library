<template>
  <div style="display: grid; gap: 0.75rem">
    <JtAlert
      v-if="visible"
      color="info"
      title="A new version is available"
      closable
      @close="visible = false"
    >
      Reload to get the latest fixes. Unsaved changes on this page will be kept.
      <template #actions>
        <JtButton size="sm" color="info">Reload</JtButton>
        <JtButton size="sm" variant="text" color="info" @click="visible = false">Later</JtButton>
      </template>
    </JtAlert>
    <JtButton v-else variant="outlined" style="justify-self: start" @click="visible = true">
      Show it again
    </JtButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtAlert, JtButton } from '@james-tanuwidjaja/vue3-components';

const visible = ref(true);
</script>
