<template>
  <div class="doc-stack">
    <JtFileUpload v-model="files" label="Documents" multiple />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Files: {{ files.map((f) => f.name).join(', ') || '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtFileUpload } from '@james-tanuwidjaja/vue3-components';
import type { JtFileItem } from '@james-tanuwidjaja/vue3-components';

// Several files: each pick or drop adds to the list.
const files = ref<JtFileItem[]>([]);
</script>
