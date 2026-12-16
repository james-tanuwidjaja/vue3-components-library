<template>
  <div class="ex-view">
    <JtPageHeader title="Announcements" subtitle="News for everyone in the company" />

    <!-- No height: the app's main area scrolls, and more posts load near its end. -->
    <JtInfiniteScroll empty-text="You're all caught up." @load="load">
      <div class="ex-feed">
        <JtCard v-for="post in posts" :key="post.id">
          <template #header>
            <div class="ex-person">
              <JtAvatar :name="post.author" size="sm" />
              <div>
                <div style="font-weight: 600">{{ post.author }}</div>
                <div class="ex-muted">{{ formatDate(parseISODate(post.date), 'DD MMM YYYY') }}</div>
              </div>
            </div>
          </template>
          <h3 style="margin: 0 0 0.25rem; font-size: 1rem">{{ post.title }}</h3>
          <p style="margin: 0">{{ post.body }}</p>
        </JtCard>
      </div>
    </JtInfiniteScroll>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import {
  JtAvatar,
  JtCard,
  JtInfiniteScroll,
  JtPageHeader,
  formatDate,
  parseISODate,
} from '@james-tanuwidjaja/vue3-components';
import type { JtInfiniteScrollLoad } from '@james-tanuwidjaja/vue3-components';

import { fetchPosts, type Post } from './data';

const PAGE = 8;
const posts = ref<Post[]>([]);

async function load({ done }: JtInfiniteScrollLoad): Promise<void> {
  const next = await fetchPosts(posts.value.length, PAGE);
  posts.value.push(...next);
  done(next.length < PAGE ? 'empty' : 'ok');
}
</script>

<style scoped>
.ex-feed {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 40rem;
}
</style>
