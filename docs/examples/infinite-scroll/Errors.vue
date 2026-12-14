<template>
  <div class="doc-stack">
    <JtTextField v-model="search" label="Search orders" @update:model-value="restart" />
    <JtInfiniteScroll ref="scroller" :height="260" @load="load">
      <ul class="infinite-demo">
        <li v-for="order in orders" :key="order">Order #{{ order }}</li>
      </ul>
      <template #error="{ retry }">
        <JtAlert color="danger" style="width: 100%">
          The server didn't answer.
          <JtButton size="sm" variant="text" @click="retry">Try again</JtButton>
        </JtAlert>
      </template>
    </JtInfiniteScroll>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';

import {
  JtAlert,
  JtButton,
  JtInfiniteScroll,
  JtTextField,
} from '@james-tanuwidjaja/vue3-components';
import type { JtInfiniteScrollLoad } from '@james-tanuwidjaja/vue3-components';

const search = ref('');
const orders = ref<number[]>([]);
const scroller = useTemplateRef<InstanceType<typeof JtInfiniteScroll>>('scroller');
let calls = 0;

async function load({ done }: JtInfiniteScrollLoad) {
  await new Promise((resolve) => setTimeout(resolve, 400));
  // Every third request fails, to show the error slot.
  if (++calls % 3 === 0) return done('error');
  const start = orders.value.length;
  orders.value.push(...Array.from({ length: 10 }, (_, i) => 5000 + start + i));
  done(orders.value.length >= 40 ? 'empty' : 'ok');
}

// A new search clears the list and loads from the top again.
function restart() {
  orders.value = [];
  scroller.value?.reset();
}
</script>

<style scoped>
.infinite-demo {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}
.infinite-demo li {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--color-jt-border);
}
</style>
