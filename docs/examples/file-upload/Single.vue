<template>
  <div class="doc-stack">
    <JtFileUpload v-model="files" label="Profile photo" accept="image/*" />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      File: {{ files[0]?.name ?? '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtFileUpload } from '@james-tanuwidjaja/vue3-components';
import type { JtFileItem } from '@james-tanuwidjaja/vue3-components';

// One file: picking another replaces it.
const files = ref<JtFileItem[]>([]);
</script>
