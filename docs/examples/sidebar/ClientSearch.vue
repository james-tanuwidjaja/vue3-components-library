<template>
  <div style="display: flex; flex-direction: column; gap: 1rem">
    <div class="doc-row">
      <span style="font-size: 0.8125rem">Scope</span>
      <JtButton
        v-for="option in scopes"
        :key="option"
        size="sm"
        :variant="scope === option ? 'filled' : 'tonal'"
        :color="scope === option ? 'primary' : 'secondary'"
        @click="scope = option"
      >
        {{ option }}
      </JtButton>
    </div>
    <div class="doc-row">
      <span style="font-size: 0.8125rem">View</span>
      <JtButton
        v-for="option in views"
        :key="option"
        size="sm"
        :variant="view === option ? 'filled' : 'tonal'"
        :color="view === option ? 'primary' : 'secondary'"
        @click="view = option"
      >
        {{ option }}
      </JtButton>
    </div>

    <div style="display: flex; height: 24rem">
      <JtSidebar
        v-model:search="query"
        :items="items"
        searchable
        :search-scope="scope"
        :search-view="view"
        :search-filter="matchLabelOrKeywords"
      />
    </div>
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Try &ldquo;user&rdquo;, &ldquo;admin&rdquo; or &ldquo;invoice&rdquo; (a keyword on Billing).
      Query: {{ query || '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtSidebar } from '@james-tanuwidjaja/vue3-components';
import type {
  JtMenuItem,
  JtMenuSearchScope,
  JtMenuSearchView,
} from '@james-tanuwidjaja/vue3-components';

const scopes: JtMenuSearchScope[] = ['all', 'top', 'children'];
const views: JtMenuSearchView[] = ['tree', 'flat'];
const scope = ref<JtMenuSearchScope>('all');
const view = ref<JtMenuSearchView>('tree');
const query = ref('');

// Match the label, or any of the item's own `keywords`.
const matchLabelOrKeywords = (item: JtMenuItem, text: string): boolean => {
  const needle = text.toLowerCase();
  const keywords = (item.keywords as string[] | undefined) ?? [];
  return [item.label, ...keywords].some((word) => word.toLowerCase().includes(needle));
};

const items: JtMenuItem[] = [
  { type: 'title', label: 'Main' },
  { key: 'dashboard', label: 'Dashboard', icon: 'mdi mdi-view-dashboard-outline' },
  { key: 'users', label: 'Users', icon: 'mdi mdi-account-outline' },
  { type: 'title', label: 'System' },
  {
    key: 'admin',
    label: 'Administration',
    icon: 'mdi mdi-shield-account-outline',
    children: [
      { key: 'admin-users', label: 'User accounts' },
      { key: 'roles', label: 'Roles' },
      // Kept out of search results.
      { key: 'audit', label: 'Audit log', searchable: false },
    ],
  },
  {
    key: 'finance',
    label: 'Finance',
    icon: 'mdi mdi-cash-multiple',
    children: [{ key: 'billing', label: 'Billing', keywords: ['invoice', 'payment'] }],
  },
];
</script>
