<template>
  <div class="doc-stack scan-demo">
    <JtScanField
      ref="field"
      label="Scan items"
      placeholder="Scan a barcode or type one and press Enter"
      :hint="hint"
      @scan="onScan"
      @duplicate="onDuplicate"
    />
    <ul v-if="lines.length" class="scan-demo__list">
      <li v-for="line in lines" :key="line.code">
        <code>{{ line.code }}</code>
        <span>&times; {{ line.count }}</span>
      </li>
    </ul>
    <div class="doc-row">
      <JtButton variant="outlined" size="sm" @click="clear">Clear</JtButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtButton, JtScanField } from '@james-tanuwidjaja/vue3-components';

const field = ref<InstanceType<typeof JtScanField>>();
const lines = ref<{ code: string; count: number }[]>([]);
const hint = ref('Try 8991234567890, then the same code again at once.');

function onScan(code: string): void {
  const line = lines.value.find((l) => l.code === code);
  if (line) line.count += 1;
  else lines.value.unshift({ code, count: 1 });
  hint.value = `Added ${code}.`;
}

// A scanner that reads the same label twice in a row sends it twice; the field drops the repeat.
function onDuplicate(code: string): void {
  hint.value = `Ignored a repeated scan of ${code}. Scan it again after a second to add another.`;
}

function clear(): void {
  lines.value = [];
  field.value?.reset();
  field.value?.focus();
}
</script>

<style scoped>
.scan-demo {
  max-width: 26rem;
}
.scan-demo__list {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}
.scan-demo__list li {
  display: flex;
  justify-content: space-between;
  padding: 0.375rem 0.25rem;
  border-bottom: 1px solid var(--color-jt-border);
}
</style>
