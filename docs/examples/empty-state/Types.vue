<template>
  <div class="doc-grid-3">
    <JtEmptyState title="No invoices yet" description="Invoices you create or import show up here.">
      <template #actions>
        <JtButton size="sm">Create invoice</JtButton>
      </template>
    </JtEmptyState>
    <JtEmptyState
      type="search"
      title="No results"
      description="Nothing matches &ldquo;acme ltd&rdquo;. Check the spelling or try fewer words."
    />
    <JtEmptyState
      type="error"
      title="Couldn't load invoices"
      description="The server didn't answer. Your data is safe."
    >
      <template #actions>
        <JtButton size="sm" variant="outlined">Try again</JtButton>
      </template>
    </JtEmptyState>
  </div>
</template>

<script setup lang="ts">
import { JtButton, JtEmptyState } from '@james-tanuwidjaja/vue3-components';
</script>

<style scoped>
.doc-grid-3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}
</style>
