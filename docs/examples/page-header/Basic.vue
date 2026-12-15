<template>
  <div class="doc-headers">
    <JtPageHeader
      title="Invoice INV-2026-0042"
      :breadcrumbs="breadcrumbs"
      :link-component="RouterLink"
      back-to="/components/page-header"
      back-label="Back to invoices"
    >
      <template #subtitle>
        <JtStatusChip color="warning" dot size="sm">Pending approval</JtStatusChip>
        &nbsp;Acme Ltd &middot; due 31 Dec 2026
      </template>
      <template #actions>
        <JtButton variant="tonal" color="secondary">Download PDF</JtButton>
        <JtButton>Approve</JtButton>
        <JtActionMenu :items="more" label="More actions" />
      </template>
    </JtPageHeader>

    <JtPageHeader title="New customer" subtitle="Back asks before leaving" @back="onBack">
      <template #actions>
        <JtButton>Save</JtButton>
      </template>
    </JtPageHeader>
    <p class="doc-status">{{ status }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';

import {
  JtActionMenu,
  JtButton,
  JtPageHeader,
  JtStatusChip,
} from '@james-tanuwidjaja/vue3-components';
import type { JtActionMenuAction, JtBreadcrumb } from '@james-tanuwidjaja/vue3-components';

const breadcrumbs: JtBreadcrumb[] = [
  { label: 'Home', to: '/' },
  { label: 'Invoices', to: '/components/page-header' },
  { label: 'INV-2026-0042' },
];
const more: JtActionMenuAction[] = [{ label: 'Duplicate' }, { label: 'Void', color: 'danger' }];
const status = ref('');

// With no back-to, @back alone shows the arrow; handle it yourself, e.g. ask about unsaved changes.
function onBack(): void {
  status.value = 'back clicked: check for unsaved changes, then router.push(...)';
}
</script>

<style scoped>
.doc-headers {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.doc-status {
  margin: -1.25rem 0 0;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
