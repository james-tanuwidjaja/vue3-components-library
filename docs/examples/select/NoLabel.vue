<template>
  <div class="doc-row">
    <span>Showing stock for</span>
    <!-- No visible label: aria-label names the select for screen readers. -->
    <JtSelect
      v-model="site"
      :items="sites"
      aria-label="Location"
      density="compact"
      style="width: 12rem"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtSelect } from '@james-tanuwidjaja/vue3-components';

const sites = [
  { value: 'main', label: 'Main warehouse' },
  { value: 'north', label: 'North depot' },
];
const site = ref('main');
</script>
