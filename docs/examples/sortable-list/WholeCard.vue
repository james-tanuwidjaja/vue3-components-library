<template>
  <div class="doc-stack">
    <JtSortableList v-model="columns" :handle="false" label="Column order">
      <template #item="{ item }">
        <div class="whole-card-demo">
          <JtCheckbox v-model="item.visible" :label="item.title" />
        </div>
      </template>
    </JtSortableList>
    <code>{{ columns.filter((c) => c.visible).map((c) => c.key) }}</code>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtCheckbox, JtSortableList } from '@james-tanuwidjaja/vue3-components';

// The whole card is the handle; the checkbox inside still toggles on click.
const columns = ref([
  { key: 'sku', title: 'SKU', visible: true },
  { key: 'name', title: 'Product name', visible: true },
  { key: 'stock', title: 'In stock', visible: true },
  { key: 'price', title: 'Price', visible: false },
  { key: 'updated', title: 'Last updated', visible: true },
]);
</script>

<style scoped>
.whole-card-demo {
  display: flex;
  align-items: center;
}
</style>
