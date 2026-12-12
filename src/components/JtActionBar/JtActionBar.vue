<template>
  <div
    class="jt-action-bar"
    :class="[`jt-action-bar--${align}`, { 'jt-action-bar--sticky': sticky }]"
    :role="label ? 'group' : undefined"
    :aria-label="label"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { JtActionBarAlign } from '@/types';

withDefaults(
  defineProps<{
    /**
     * Stick to the bottom of the scroll area while the bar's parent is on screen, so Submit and
     * Cancel stay in view on long forms. Off, the bar sits where it is in the page.
     */
    sticky?: boolean;
    /** Where the buttons go: `end` (default), `start`, or `between` to spread them out. */
    align?: JtActionBarAlign;
    /** Accessible name; when set the bar is announced as a group, e.g. "Form actions". */
    label?: string;
  }>(),
  { sticky: true, align: 'end', label: undefined },
);

defineSlots<{ default?: () => unknown }>();
</script>
