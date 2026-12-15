<template>
  <svg
    viewBox="0 0 10 16"
    fill="currentColor"
    aria-hidden="true"
    :data-direction="direction ?? 'none'"
  >
    <path v-for="d in paths" :key="d" :d="d" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { JtSortDirection } from '@/types';

/**
 * Sort indicator for table headers: both arrows when unsorted, one arrow when sorted.
 * Drawn as an SVG in `currentColor` instead of text glyphs, because iOS shows the
 * unsorted up-down arrow (U+2195) character as a color emoji.
 */
const props = defineProps<{ direction?: JtSortDirection }>();

const UP = 'M5 1.5 8.5 6.5h-7z';
const DOWN = 'M1.5 9.5h7L5 14.5z';
const UP_CENTERED = 'M5 5 9 11H1z';
const DOWN_CENTERED = 'M1 5h8l-4 6z';

const paths = computed(() => {
  if (props.direction === 'asc') return [UP_CENTERED];
  if (props.direction === 'desc') return [DOWN_CENTERED];
  return [UP, DOWN];
});
</script>
