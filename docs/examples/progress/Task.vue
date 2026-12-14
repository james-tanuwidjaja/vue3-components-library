<template>
  <div class="doc-stack" style="max-width: 28rem">
    <JtProgress :value="done" :max="files" label="Uploading invoices">
      <template #default="{ value, max }">{{ value }} of {{ max }} files</template>
    </JtProgress>
    <div class="doc-row">
      <JtButton :loading="running" @click="start">Upload {{ files }} invoices</JtButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { JtButton, JtProgress } from '@james-tanuwidjaja/vue3-components';

const files = 10;
const done = ref(0);
const running = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

// Stands in for real uploads: one file every 400 ms.
function step(): void {
  done.value += 1;
  if (done.value < files) timer = setTimeout(step, 400);
  else running.value = false;
}

function start(): void {
  done.value = 0;
  running.value = true;
  timer = setTimeout(step, 400);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>
