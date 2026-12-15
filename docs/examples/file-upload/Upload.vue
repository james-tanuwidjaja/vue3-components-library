<template>
  <div class="doc-stack">
    <JtFileUpload
      v-model="files"
      label="Attachments"
      hint="PDF or images, up to 5 MB each, at most 5 files."
      accept=".pdf,image/*"
      :max-size="5 * 1024 * 1024"
      :max-files="5"
      :upload="uploadFile"
      multiple
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Ids to save with the form: {{ ids.join(', ') || '\u2014' }}
      <span v-if="busy">(waiting for uploads)</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { JtFileUpload } from '@james-tanuwidjaja/vue3-components';
import type { JtFileItem, JtFileUploadOptions } from '@james-tanuwidjaja/vue3-components';

const files = ref<JtFileItem[]>([]);
const ids = computed(() =>
  files.value.filter((f) => f.status === 'done').map((f) => f.result as string),
);
// Keep the Save button disabled while this is true.
const busy = computed(() => files.value.some((f) => f.status === 'uploading'));

// Stands in for your upload: reports progress and resolves with the stored file's id.
// Files named with "fail" fail, to show Retry.
async function uploadFile(file: File, { onProgress, signal }: JtFileUploadOptions) {
  for (let percent = 0; percent <= 100; percent += 10) {
    if (signal.aborted) throw new Error('Cancelled');
    onProgress(percent);
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  if (file.name.includes('fail')) throw new Error('The server refused the file');
  return `file_${Math.random().toString(36).slice(2, 8)}`;
}
</script>
