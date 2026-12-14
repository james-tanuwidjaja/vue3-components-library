<template>
  <JtDescriptionList :items="items" :data="ticket">
    <template #item-status="{ value }">
      <JtStatusChip :color="value === 'open' ? 'warning' : 'success'" :label="String(value)" dot />
    </template>
    <template #item-assignee="{ value }">
      <span class="doc-row" style="gap: 0.5rem">
        <JtAvatar :name="String(value)" size="xs" />
        {{ value }}
      </span>
    </template>
    <template #item-watchers="{ value }">
      <JtAvatarGroup :items="value as JtAvatarItem[]" :max="4" size="xs" label="Watchers" />
    </template>
  </JtDescriptionList>
</template>

<script setup lang="ts">
import {
  JtAvatar,
  JtAvatarGroup,
  JtDescriptionList,
  JtStatusChip,
} from '@james-tanuwidjaja/vue3-components';
import type { JtAvatarItem, JtDescriptionItem } from '@james-tanuwidjaja/vue3-components';

const ticket = {
  status: 'open',
  assignee: 'Bob Tanaka',
  watchers: [
    { name: 'Alice Moreau' },
    { name: 'Carol Diaz' },
    { name: 'Dan Okafor' },
    { name: 'Eve Lindqvist' },
    { name: 'Frank Hu' },
  ],
  created: '2026-12-10',
};

const items: JtDescriptionItem[] = [
  { key: 'status', label: 'Status' },
  { key: 'assignee', label: 'Assignee' },
  { key: 'watchers', label: 'Watchers' },
  { key: 'created', label: 'Created', type: 'date' },
];
</script>
