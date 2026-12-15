<template>
  <div class="doc-stack">
    <JtFileUpload
      v-model="files"
      label="Contract documents"
      :upload="uploadFile"
      multiple
      @remove="onRemove"
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      To detach on save: {{ removed.join(', ') || '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtFileUpload } from '@james-tanuwidjaja/vue3-components';
import type { JtFileItem, JtFileUploadOptions } from '@james-tanuwidjaja/vue3-components';

// Files already on the server: status 'done', no `file`, and a link to download them.
const files = ref<JtFileItem[]>([
  { id: 'doc_1', name: 'contract-2026.pdf', size: 482_133, status: 'done', url: '#' },
  { id: 'doc_2', name: 'appendix-a.pdf', size: 91_204, status: 'done', url: '#' },
]);

// Remember what was removed, to detach it from the record when the form is saved.
const removed = ref<string[]>([]);
function onRemove(item: JtFileItem) {
  removed.value.push(String(item.result ?? item.id));
}

async function uploadFile(_file: File, { onProgress }: JtFileUploadOptions) {
  onProgress(50);
  await new Promise((resolve) => setTimeout(resolve, 600));
  return 'new_id';
}
</script>
