<template>
  <div class="doc-row">
    <JtActionMenu :items="actions" @select="picked = $event.label ?? ''" />
    <JtActionMenu :items="actions" size="sm" placement="bottom-start" label="Small menu" />
    <span style="font-size: 0.875rem">Picked: {{ picked || '\u2014' }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtActionMenu } from '@james-tanuwidjaja/vue3-components';
import type { JtActionMenuAction } from '@james-tanuwidjaja/vue3-components';

const picked = ref('');

const actions: JtActionMenuAction[] = [
  { value: 'edit', label: 'Edit', icon: 'mdi mdi-pencil-outline' },
  { value: 'duplicate', label: 'Duplicate', icon: 'mdi mdi-content-copy' },
  { value: 'export', label: 'Export (coming soon)', icon: 'mdi mdi-download', disabled: true },
  { divider: true },
  { value: 'delete', label: 'Delete', icon: 'mdi mdi-delete-outline', color: 'danger' },
];
</script>
