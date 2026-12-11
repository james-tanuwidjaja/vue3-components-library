<template>
  <svg
    v-if="paths"
    class="jt-status-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="d in paths" :key="d" :d="d" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { STATUS_ICON_PATHS } from '@/constants';
import type { JtButtonColor } from '@/types';

/** Inline icon for `success`, `info`, `warning` and `danger`; renders nothing for other colors. */
const props = defineProps<{ color?: JtButtonColor }>();

const paths = computed(() => (props.color ? STATUS_ICON_PATHS[props.color] : undefined));
</script>
