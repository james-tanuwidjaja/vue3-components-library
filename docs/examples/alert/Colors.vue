<template>
  <div style="display: grid; gap: 0.75rem">
    <JtAlert>Exports run overnight and are ready by 7 AM.</JtAlert>
    <JtAlert color="success">Your changes were published.</JtAlert>
    <JtAlert color="warning">This customer's credit limit is almost reached.</JtAlert>
    <JtAlert color="danger">The payment provider is not responding. Try again later.</JtAlert>
  </div>
</template>

<script setup lang="ts">
import { JtAlert } from '@james-tanuwidjaja/vue3-components';
</script>
