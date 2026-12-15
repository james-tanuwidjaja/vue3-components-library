<template>
  <div style="display: flex; flex-direction: column; gap: 1rem">
    <div class="doc-row">
      <JtButton size="sm" variant="tonal" color="secondary" @click="sidebar?.reload()">
        Reload
      </JtButton>
      <JtButton
        size="sm"
        :variant="failNext ? 'filled' : 'tonal'"
        :color="failNext ? 'primary' : 'secondary'"
        @click="failNext = !failNext"
      >
        Fail the next load
      </JtButton>
    </div>

    <div style="display: flex; height: 20rem">
      <JtSidebar ref="sidebar" :load="loadMenu" @select="selected = $event.label">
        <template #bottom>Selected: {{ selected ?? '\u2014' }}</template>
      </JtSidebar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';

import { JtButton, JtSidebar } from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem } from '@james-tanuwidjaja/vue3-components';

const sidebar = useTemplateRef('sidebar');
const selected = ref<string>();
const failNext = ref(false);

// Stands in for `fetch('/api/menu', { signal }).then((res) => res.json())`.
async function loadMenu({ signal }: { signal: AbortSignal }): Promise<JtMenuItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  signal.throwIfAborted();
  if (failNext.value) {
    failNext.value = false;
    throw new Error('Network error');
  }
  return [
    { type: 'title', label: 'Main' },
    { key: 'dashboard', label: 'Dashboard', icon: 'mdi mdi-view-dashboard-outline' },
    { key: 'orders', label: 'Orders', icon: 'mdi mdi-cart-outline' },
    {
      key: 'settings',
      label: 'Settings',
      icon: 'mdi mdi-cog-outline',
      children: [
        { key: 'profile', label: 'Profile' },
        { key: 'billing', label: 'Billing' },
      ],
    },
  ];
}
</script>
