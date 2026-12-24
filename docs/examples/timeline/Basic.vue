<template>
  <JtTimeline :items="steps" label="Approval of PR-2041" />
</template>

<script setup lang="ts">
import { JtTimeline, type JtTimelineItem } from '@james-tanuwidjaja/vue3-components';

const steps: JtTimelineItem[] = [
  {
    title: 'Requested by Mara Ellison',
    description: '3 laptops, $4,200',
    date: '2026-12-14T09:12',
    icon: 'mdi mdi-file-document-outline',
  },
  {
    title: 'Approved by Tobias Wren',
    description: 'Within the team budget.',
    date: '2026-12-14T15:40',
    color: 'success',
    icon: 'mdi mdi-check',
  },
  {
    title: 'Sent back by Finance',
    description: 'Please add the second quote.',
    date: '2026-12-15T10:05',
    color: 'warning',
    icon: 'mdi mdi-undo',
  },
  { title: 'Finance approval', date: 'Waiting', icon: 'mdi mdi-clock-outline', pending: true },
];
</script>
