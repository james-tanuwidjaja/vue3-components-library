<template>
  <span class="jt-status-chip" :class="classes" :style="style">
    <span v-if="dot" class="jt-status-chip__dot" aria-hidden="true"></span>
    <slot name="prepend" />
    <span class="jt-status-chip__label">
      <slot>{{ label }}</slot>
    </span>
    <slot name="append" />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useDefaults } from '@/composables';
import { STATUS_COLOR_NAMES } from '@/constants';
import type {
  JtStatusChipColor,
  JtStatusChipVariant,
  JtStatusColorName,
  JtStatusSize,
} from '@/types';

const props = withDefaults(
  defineProps<{
    /** The text. The default slot replaces it. */
    label?: string | number;
    /**
     * A built-in color name, or any CSS color (`'#7c3aed'`, `'var(--brand)'`) for statuses of
     * your own.
     */
    color?: JtStatusChipColor;
    /** Visual style: `tonal` (soft tinted fill), `outlined` or `filled`. */
    variant?: JtStatusChipVariant;
    /** Show a colored dot before the label. */
    dot?: boolean;
    /** Size. */
    size?: JtStatusSize;
  }>(),
  {
    label: undefined,
    color: undefined,
    variant: undefined,
    dot: false,
    size: undefined,
  },
);

const pick = useDefaults('JtStatusChip');
const color = computed(() => pick<JtStatusChipColor>('color', props.color, 'neutral'));
const variant = computed(() => pick<JtStatusChipVariant>('variant', props.variant, 'tonal'));
const size = computed(() => pick<JtStatusSize>('size', props.size, 'md'));

const isNamed = computed(() => STATUS_COLOR_NAMES.includes(color.value as JtStatusColorName));

const classes = computed(() => [
  `jt-status-chip--${variant.value}`,
  `jt-status-chip--${size.value}`,
  isNamed.value ? `jt-status-chip--${color.value}` : 'jt-status-chip--custom',
]);

// A CSS color is passed through a custom property, so every variant tints from it.
const style = computed(() =>
  isNamed.value ? undefined : { '--jt-status-chip-color': color.value },
);
</script>
