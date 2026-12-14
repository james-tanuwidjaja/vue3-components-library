<template>
  <div
    class="jt-progress"
    :class="classes"
    :style="style"
    role="progressbar"
    :aria-label="label || undefined"
    aria-valuemin="0"
    :aria-valuemax="safeMax"
    :aria-valuenow="indeterminate ? undefined : clampedValue"
  >
    <svg
      v-if="variant === 'circular'"
      class="jt-progress__ring"
      viewBox="0 0 44 44"
      aria-hidden="true"
    >
      <circle class="jt-progress__track" cx="22" cy="22" r="20" />
      <circle
        class="jt-progress__bar"
        cx="22"
        cy="22"
        r="20"
        pathLength="100"
        :style="indeterminate ? undefined : { strokeDashoffset: 100 - percent }"
      />
    </svg>
    <div v-else class="jt-progress__track" aria-hidden="true">
      <div
        class="jt-progress__bar"
        :style="indeterminate ? undefined : { width: `${percent}%` }"
      ></div>
    </div>
    <span v-if="hasText" class="jt-progress__value">
      <slot :value="clampedValue" :max="safeMax" :percent="percent">
        {{ indeterminate ? '' : `${Math.round(percent)}%` }}
      </slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';

import { useDefaults } from '@/composables';
import type { JtProgressColor, JtProgressSize, JtProgressVariant } from '@/types';

const props = withDefaults(
  defineProps<{
    /**
     * How far along the task is, from 0 to `max`. Leave it out (or `null`) while the length
     * isn't known: the bar or ring then moves on its own.
     */
    value?: number | null;
    /** The value that means done. */
    max?: number;
    /** `linear` (a bar, default) or `circular` (a ring). */
    variant?: JtProgressVariant;
    /** Semantic color. */
    color?: JtProgressColor;
    /**
     * `sm`, `md` (default) or `lg`, or a number of pixels: the bar's thickness for `linear`,
     * the ring's diameter for `circular`.
     */
    size?: JtProgressSize;
    /** Show the percentage beside the bar or inside the ring. */
    showValue?: boolean;
    /** What screen readers call it, e.g. `'Uploading invoices'`. */
    label?: string;
  }>(),
  {
    value: undefined,
    max: 100,
    variant: undefined,
    color: undefined,
    size: undefined,
    showValue: false,
    label: undefined,
  },
);

defineSlots<{
  /** Replaces the percentage text, e.g. with `3 of 10 files`. Shows even without `show-value`. */
  default?: (props: { value: number | undefined; max: number; percent: number }) => unknown;
}>();

const slots = useSlots();

const NAMED_SIZES = ['sm', 'md', 'lg'];

const pick = useDefaults('JtProgress');
const variant = computed(() => pick<JtProgressVariant>('variant', props.variant, 'linear'));
const color = computed(() => pick<JtProgressColor>('color', props.color, 'primary'));
const size = computed(() => pick<JtProgressSize>('size', props.size, 'md'));

const indeterminate = computed(
  () => props.value === undefined || props.value === null || Number.isNaN(props.value),
);
// A max of 0 or less would divide by zero; treat it as the default.
const safeMax = computed(() => (props.max > 0 ? props.max : 100));
const clampedValue = computed(() =>
  indeterminate.value ? undefined : Math.min(Math.max(props.value as number, 0), safeMax.value),
);
const percent = computed(() =>
  clampedValue.value === undefined ? 0 : (clampedValue.value / safeMax.value) * 100,
);
const hasText = computed(() => !!slots.default || (props.showValue && !indeterminate.value));

const classes = computed(() => {
  const list = [`jt-progress--${variant.value}`, `jt-progress--${color.value}`];
  if (typeof size.value === 'string' && NAMED_SIZES.includes(size.value)) {
    list.push(`jt-progress--${size.value}`);
  }
  if (indeterminate.value) list.push('jt-progress--indeterminate');
  return list;
});

const style = computed(() =>
  typeof size.value === 'number' ? { '--_progress-size': `${size.value}px` } : undefined,
);
</script>
