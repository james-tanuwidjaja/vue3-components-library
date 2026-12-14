<template>
  <JtInfiniteScroll :height="320" @load="load">
    <ul class="infinite-demo">
      <li v-for="person in people" :key="person.id">
        <JtAvatar :name="person.name" size="sm" />
        {{ person.name }}
      </li>
    </ul>
  </JtInfiniteScroll>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtAvatar, JtInfiniteScroll } from '@james-tanuwidjaja/vue3-components';
import type { JtInfiniteScrollLoad } from '@james-tanuwidjaja/vue3-components';

const names = [
  'Ada Lovelace',
  'Grace Hopper',
  'Alan Turing',
  'Margaret Hamilton',
  'Linus Torvalds',
];
const people = ref<{ id: number; name: string }[]>([]);

// Stands in for your API: 15 people per page, 60 in all.
async function fetchPeople(offset: number) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const count = Math.max(0, Math.min(15, 60 - offset));
  return Array.from({ length: count }, (_, i) => ({
    id: offset + i,
    name: `${names[(offset + i) % names.length]} ${offset + i + 1}`,
  }));
}

async function load({ done }: JtInfiniteScrollLoad) {
  const next = await fetchPeople(people.value.length);
  people.value.push(...next);
  done(next.length < 15 ? 'empty' : 'ok');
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
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--color-jt-border);
}
</style>
