<template>
  <JtStatusChip
    v-if="status"
    class="doc-release-tag"
    :label="status === 'unreleased' ? 'Unreleased' : `New in ${minorLabel(since!)}`"
    :color="status === 'unreleased' ? 'warning' : 'info'"
    size="sm"
    :title="
      status === 'unreleased'
        ? `Not on npm yet: coming in ${since}. You are reading docs for main.`
        : `Added in ${since}`
    "
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { JtStatusChip } from '@james-tanuwidjaja/vue3-components';

import { minorLabel, releaseStatus } from '../release.util';

/** "Unreleased" or "New in x.y" for a feature added in `since`; nothing for older ones. */
const props = defineProps<{ since?: string }>();

const status = computed(() => releaseStatus(props.since));
</script>
