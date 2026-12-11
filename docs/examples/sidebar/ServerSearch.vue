<template>
  <div style="display: flex; height: 22rem">
    <JtSidebar
      :items="items"
      searchable
      search-view="flat"
      :search-fn="searchMenu"
      :search-min-length="2"
      search-placeholder="Search 1,000 stores"
    />
  </div>
</template>

<script setup lang="ts">
import { JtSidebar } from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem, JtMenuSearchFn } from '@james-tanuwidjaja/vue3-components';

const items: JtMenuItem[] = [
  { key: 'home', label: 'Home', icon: 'mdi mdi-home-outline' },
  { key: 'reports', label: 'Reports', icon: 'mdi mdi-chart-box-outline' },
];

// A menu too big to send to the browser; the server searches it.
const serverMenu: JtMenuItem[] = Array.from({ length: 20 }, (_, section) => ({
  key: `region-${section + 1}`,
  label: `Region ${section + 1}`,
  children: Array.from({ length: 50 }, (_, page) => ({
    key: `store-${section + 1}-${page + 1}`,
    label: `Store ${section + 1}-${page + 1}`,
  })),
}));

// Stands in for `fetch(`/api/menu/search?q=${query}&scope=${scope}`, { signal })`.
// Matches are returned nested under their region, so the flat view can show the path.
const searchMenu: JtMenuSearchFn = async (query, { signal }) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  signal.throwIfAborted();
  const needle = query.toLowerCase();
  return serverMenu
    .map((region) => ({
      ...region,
      children: region.children!.filter((store) => store.label.toLowerCase().includes(needle)),
    }))
    .filter((region) => region.children.length > 0)
    .slice(0, 5);
};
</script>
