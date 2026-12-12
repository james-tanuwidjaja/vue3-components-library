<template>
  <div class="doc-grid">
    <JtCard
      v-for="variant in variants"
      :key="variant"
      :variant="variant"
      :title="`${variant} card`"
      subtitle="Title, subtitle and actions"
    >
      <template #actions>
        <JtActionMenu :items="menu" size="sm" label="More actions" />
      </template>
      A surface for one piece of a page: a summary, a chart or a group of fields.
      <template #footer>
        <JtButton size="sm" variant="tonal" color="secondary">Details</JtButton>
      </template>
    </JtCard>
  </div>
</template>

<script setup lang="ts">
import { JtActionMenu, JtButton, JtCard } from '@james-tanuwidjaja/vue3-components';
import type { JtActionMenuAction, JtCardVariant } from '@james-tanuwidjaja/vue3-components';

const variants: JtCardVariant[] = ['outlined', 'elevated', 'flat'];
const menu: JtActionMenuAction[] = [{ label: 'Edit' }, { label: 'Delete', color: 'danger' }];
</script>

<style scoped>
.doc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}
</style>
