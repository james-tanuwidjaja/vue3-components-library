<template>
  <div class="doc-stack">
    <JtScanField
      label="Product"
      placeholder="Scan a product"
      :repeat-delay="0"
      :min-length="4"
      :error-messages="error"
      hint="Known codes: 1001, 1002. Codes under 4 characters are ignored."
      @scan="lookUp"
    />
    <p v-if="found" class="lookup-demo__found">{{ found }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtScanField } from '@james-tanuwidjaja/vue3-components';

const products: Record<string, string> = { '1001': 'USB-C cable 2 m', '1002': 'Label roll 4 x 6' };
const error = ref('');
const found = ref('');

// Stands in for a request to your API.
function lookUp(code: string): void {
  const name = products[code];
  error.value = name ? '' : `No product with code ${code}`;
  found.value = name ? `${code}: ${name}` : '';
}
</script>

<style scoped>
.lookup-demo__found {
  margin: 0;
  font-size: 0.875rem;
}
</style>
