<template>
  <div class="doc-stack" style="max-width: none">
    <div class="doc-row">
      <JtAvatar v-for="name in names" :key="name" :name="name" />
      <JtAvatar name="Grace Hopper" :src="photo" />
      <JtAvatar name="Broken Link" src="/does-not-exist.png" />
      <JtAvatar />
    </div>
    <div class="doc-row">
      <JtAvatar v-for="size in sizes" :key="size" name="Ada Lovelace" :size="size" />
      <JtAvatar name="Ada Lovelace" :size="72" />
    </div>
    <div class="doc-row">
      <JtAvatar name="Ada Lovelace" shape="rounded" />
      <JtAvatar name="Ada Lovelace" color="primary" />
      <JtAvatar name="Ada Lovelace" color="neutral" />
      <JtAvatar name="Ada Lovelace" color="#0f172a" />
      <JtAvatar alt="Support team" color="info">
        <i class="mdi mdi-headset" aria-hidden="true" />
      </JtAvatar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { JtAvatar } from '@james-tanuwidjaja/vue3-components';
import type { JtAvatarSize } from '@james-tanuwidjaja/vue3-components';

const names = ['Alice Moreau', 'Bob Tanaka', 'Carol Diaz', 'Dan Okafor', 'Eve'];
const sizes: JtAvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

// A tiny inline picture, so the example works offline.
const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#fde68a"/><circle cx="20" cy="16" r="7" fill="#92400e"/><path d="M6 40c2-9 8-13 14-13s12 4 14 13z" fill="#92400e"/></svg>',
  );
</script>
