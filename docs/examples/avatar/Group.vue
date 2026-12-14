<template>
  <div class="doc-stack" style="max-width: none">
    <div class="doc-row">
      <JtAvatarGroup :items="people" label="Assignees" />
    </div>
    <div class="doc-row">
      <JtAvatarGroup :items="people" :max="4" label="Assignees" />
      <span style="font-size: 0.875rem">max 4: three avatars and +3</span>
    </div>
    <div class="doc-row">
      <JtAvatarGroup :items="people.slice(0, 3)" :total="128" size="sm" label="Members" />
      <span style="font-size: 0.875rem">the first page of 128 members</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { JtAvatarGroup } from '@james-tanuwidjaja/vue3-components';
import type { JtAvatarItem } from '@james-tanuwidjaja/vue3-components';

const people: JtAvatarItem[] = [
  { key: 1, name: 'Alice Moreau' },
  { key: 2, name: 'Bob Tanaka' },
  { key: 3, name: 'Carol Diaz' },
  { key: 4, name: 'Dan Okafor' },
  { key: 5, name: 'Eve Lindqvist' },
  { key: 6, name: 'Frank Hu' },
];
</script>
