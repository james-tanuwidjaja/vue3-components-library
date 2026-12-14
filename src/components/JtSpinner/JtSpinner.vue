<template>
  <span
    class="jt-spinner"
    :class="classes"
    :style="style"
    :role="label ? 'status' : undefined"
    :aria-hidden="label ? undefined : 'true'"
  >
    <span v-if="label" class="jt-spinner__label">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useDefaults } from '@/composables';
import type { JtProgressColor, JtSpinnerSize } from '@/types';

const props = withDefaults(
  defineProps<{
    /** `sm` (16 px), `md` (24, default), `lg` (40), or a number of pixels. */
    size?: JtSpinnerSize;
    /** Semantic color. Without one it takes the color of the text around it. */
    color?: JtProgressColor;
    /**
     * What screen readers announce. Set it to `''` when something next to the spinner already
     * says it's loading, e.g. a button's text; the spinner is then hidden from screen readers.
     */
    label?: string;
  }>(),
  {
    size: undefined,
    color: undefined,
    label: 'Loading',
  },
);

const NAMED_SIZES = ['sm', 'md', 'lg'];

const pick = useDefaults('JtSpinner');
const size = computed(() => pick<JtSpinnerSize>('size', props.size, 'md'));
const color = computed(() => pick<JtProgressColor | undefined>('color', props.color, undefined));

// The size classes give it a fixed size of its own; the bare `.jt-spinner` (as inside
// `JtButton`) stays 1em and follows the font size.
const classes = computed(() => {
  const list: string[] = [];
  if (typeof size.value === 'number') list.push('jt-spinner--custom');
  else if (NAMED_SIZES.includes(size.value)) list.push(`jt-spinner--${size.value}`);
  if (color.value) list.push(`jt-spinner--${color.value}`);
  return list;
});

const style = computed(() =>
  typeof size.value === 'number' ? { '--_spinner-size': `${size.value}px` } : undefined,
);
</script>
