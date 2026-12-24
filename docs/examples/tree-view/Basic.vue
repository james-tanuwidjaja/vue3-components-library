<template>
  <div class="tree-demo">
    <JtTextField v-model="search" label="Find a category" density="compact" />
    <div class="doc-row">
      <JtButton size="sm" variant="text" @click="tree?.expandAll()">Expand all</JtButton>
      <JtButton size="sm" variant="text" @click="tree?.collapseAll()">Collapse all</JtButton>
    </div>
    <JtTreeView
      ref="tree"
      v-model="selected"
      v-model:expanded="expanded"
      :items="categories"
      :search="search"
      selection-mode="single"
      label="Categories"
    >
      <template #append="{ item }">
        <JtBadge v-if="item.count" :content="item.count" color="neutral" size="sm" />
      </template>
    </JtTreeView>
    <p>Selected: {{ selected ?? 'nothing' }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { JtBadge, JtButton, JtTextField, JtTreeView } from '@james-tanuwidjaja/vue3-components';

const categories = [
  {
    id: 'home',
    label: 'Home and living',
    children: [
      {
        id: 'kitchen',
        label: 'Kitchen',
        children: [
          { id: 'mugs', label: 'Mugs and cups', count: 24 },
          { id: 'boards', label: 'Cutting boards', count: 8 },
        ],
      },
      { id: 'textiles', label: 'Textiles', count: 31 },
    ],
  },
  {
    id: 'office',
    label: 'Office',
    children: [
      { id: 'paper', label: 'Notebooks', count: 17 },
      { id: 'lamps', label: 'Desk lamps', count: 5 },
    ],
  },
  { id: 'gifts', label: 'Gift cards', count: 3 },
];

const tree = useTemplateRef<InstanceType<typeof JtTreeView>>('tree');
const search = ref('');
const selected = ref<string | null>('mugs');
const expanded = ref(['home', 'kitchen']);
</script>

<style scoped>
.tree-demo {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 24rem;
}
</style>
