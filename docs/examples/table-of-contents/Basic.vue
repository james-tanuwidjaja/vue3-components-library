<template>
  <div class="toc-demo">
    <JtTableOfContents :container="content" title="Settings" :offset="40" :update-hash="false" />
    <div class="toc-demo__scroll">
      <div ref="content">
        <template v-for="section in sections" :key="section">
          <h2>{{ section }}</h2>
          <p v-for="n in 4" :key="n">
            Options for {{ section.toLowerCase() }}. Scroll here, or pick a section on the left.
          </p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { JtTableOfContents } from '@james-tanuwidjaja/vue3-components';

const content = useTemplateRef<HTMLElement>('content');
const sections = ['Company details', 'Billing', 'Notifications', 'Integrations'];
</script>

<style scoped>
.toc-demo {
  display: grid;
  grid-template-columns: 10rem 1fr;
  gap: 1.5rem;
}
.toc-demo__scroll {
  height: 16rem;
  overflow-y: auto;
}
</style>
