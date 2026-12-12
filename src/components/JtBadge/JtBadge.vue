<template>
  <span v-if="$slots.default" class="jt-badge-wrapper">
    <slot />
    <span v-if="visible" class="jt-badge jt-badge--floating" :class="classes">
      <span v-if="!dot" :aria-hidden="label ? 'true' : undefined">{{ text }}</span>
      <span v-if="label" class="jt-badge__label">{{ label }}</span>
    </span>
  </span>
  <span v-else-if="visible" class="jt-badge" :class="classes">
    <span v-if="!dot" :aria-hidden="label ? 'true' : undefined">{{ text }}</span>
    <span v-if="label" class="jt-badge__label">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useDefaults } from '@/composables';
import type { JtBadgeColor, JtStatusSize } from '@/types';

const props = withDefaults(
  defineProps<{
    /** What the badge shows: a count or a short text such as `'New'`. */
    content?: string | number;
    /** Counts above this show as `max+`, e.g. `99+`. */
    max?: number;
    /** Show a small dot with no text, e.g. for "unread". */
    dot?: boolean;
    /** Semantic color. */
    color?: JtBadgeColor;
    /** Show the badge when `content` is `0`. */
    showZero?: boolean;
    /** Size. */
    size?: JtStatusSize;
    /**
     * Text read by screen readers in place of the visible content, e.g. `'3 unread messages'`.
     * Give one with `dot`, which has no text.
     */
    label?: string;
  }>(),
  {
    content: undefined,
    max: 99,
    dot: false,
    color: undefined,
    showZero: false,
    size: undefined,
    label: undefined,
  },
);

const pick = useDefaults('JtBadge');
const color = computed(() => pick<JtBadgeColor>('color', props.color, 'primary'));
const size = computed(() => pick<JtStatusSize>('size', props.size, 'md'));

const text = computed(() => {
  const { content, max } = props;
  if (typeof content === 'number' && content > max) return `${max}+`;
  return content === undefined ? '' : String(content);
});

const visible = computed(() => {
  if (props.dot) return true;
  if (props.content === undefined || props.content === '') return false;
  return props.content !== 0 || props.showZero;
});

const classes = computed(() => [
  `jt-badge--${color.value}`,
  `jt-badge--${size.value}`,
  { 'jt-badge--dot': props.dot },
]);
</script>
