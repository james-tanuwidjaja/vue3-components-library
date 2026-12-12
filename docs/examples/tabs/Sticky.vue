<template>
  <!-- The box stands in for your page's scroll area (JtLayout's main area, or the window). -->
  <div class="doc-scroll">
    <JtTabs v-model="tab" placement="left" sticky sticky-actions label="Settings">
      <JtTabPanel v-for="section in sections" :key="section" :value="section" :title="section">
        <div class="doc-stack">
          <p v-for="n in 12" :key="n" class="doc-line">{{ section }} setting {{ n }}</p>
        </div>
      </JtTabPanel>

      <template #actions="{ prev, next, isFirst, isLast }">
        <JtButton v-if="!isFirst" variant="tonal" color="secondary" @click="prev">Back</JtButton>
        <JtButton v-if="!isLast" @click="next">Next</JtButton>
        <JtButton v-else>Save</JtButton>
      </template>
    </JtTabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtTabs, JtTabPanel } from '@james-tanuwidjaja/vue3-components';

const sections = ['General', 'Notifications', 'Billing'];
const tab = ref('General');
</script>

<style scoped>
.doc-scroll {
  max-height: 22rem;
  overflow: auto;
  /* No top padding: content scrolling through it would show above the stuck tabs. */
  padding: 0 1rem 1rem;
  border: 1px dashed var(--color-jt-border);
  border-radius: var(--radius-jt);
}

.doc-line {
  margin: 0;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-jt-border);
  font-size: 0.875rem;
}
</style>
