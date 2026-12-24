<template>
  <JtTimeline :items="changes" group-by-day density="compact" date-format="DD MMM YYYY">
    <template #title="{ item }">
      <strong>{{ item.by }}</strong>
      changed {{ item.field }}
    </template>
    <template #description="{ item }">
      <s>{{ item.from }}</s>
      &rarr; {{ item.to }}
    </template>
  </JtTimeline>
</template>

<script setup lang="ts">
import { JtTimeline, type JtTimelineItem } from '@james-tanuwidjaja/vue3-components';

// Extra fields reach the slots.
const changes: JtTimelineItem[] = [
  { title: '', by: 'Iris', field: 'price', from: '$24.00', to: '$21.50', date: '2026-12-16T14:02' },
  { title: '', by: 'Iris', field: 'stock', from: '12', to: '40', date: '2026-12-16T13:55' },
  {
    title: '',
    by: 'Hugo',
    field: 'name',
    from: 'Mug',
    to: 'Ceramic mug',
    date: '2026-12-11T08:30',
  },
];
</script>
