<template>
  <section class="jt-stat-card" :class="`jt-stat-card--${variant}`" :aria-labelledby="labelId">
    <div class="jt-stat-card__head">
      <span :id="labelId" class="jt-stat-card__label">
        <slot name="label">{{ label }}</slot>
      </span>
      <span v-if="$slots.icon" class="jt-stat-card__icon" aria-hidden="true">
        <slot name="icon" />
      </span>
    </div>

    <template v-if="loading">
      <JtSkeleton class="jt-stat-card__skeleton" height="2rem" width="60%" />
      <JtSkeleton height="1rem" width="40%" />
    </template>
    <template v-else>
      <div class="jt-stat-card__value">
        <slot name="value" :formatted="formatted">{{ formatted }}</slot>
      </div>

      <div v-if="hasTrend || trendLabel" class="jt-stat-card__trend-row">
        <span v-if="hasTrend" class="jt-stat-card__trend" :class="`jt-stat-card__trend--${tone}`">
          <svg
            v-if="direction !== 'flat'"
            class="jt-stat-card__arrow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="direction === 'up' ? 'M7 17L17 7M9 7h8v8' : 'M7 7l10 10M17 9v8H9'" />
          </svg>
          <span class="jt-stat-card__sr">{{ directionText }}</span>
          {{ trendText }}
        </span>
        <span v-if="trendLabel" class="jt-stat-card__trend-label">{{ trendLabel }}</span>
      </div>

      <svg
        v-if="spark"
        class="jt-stat-card__sparkline"
        :class="`jt-stat-card__sparkline--${sparklineColor}`"
        viewBox="0 0 100 32"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path class="jt-stat-card__spark-area" :d="spark.area" />
        <path class="jt-stat-card__spark-line" :d="spark.line" vector-effect="non-scaling-stroke" />
      </svg>

      <div v-if="$slots.footer" class="jt-stat-card__footer">
        <slot name="footer" />
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import JtSkeleton from '../JtSkeleton/JtSkeleton.vue';
import { useDefaults, useJtConfig } from '@/composables';
import { formatMoney } from '@/utils/money.util';
import type { JtCardVariant, JtProgressColor, JtStatFormat } from '@/types';

const props = withDefaults(
  defineProps<{
    /** What the number is, e.g. "Revenue". The `label` slot replaces it. */
    label?: string;
    /** The number. A string is shown as it is. */
    value?: number | string | null;
    /** How a numeric `value` is shown: `number` (default), `money`, `percent` or a function. */
    format?: JtStatFormat;
    /** Decimal places for `number` and `percent` (0 and 1 by default; `money` uses the `createJt()` setting). */
    precision?: number;
    /** Change against the previous period, in percent, e.g. `12.5` or `-3`. Shown with an arrow. */
    trend?: number | null;
    /** Text after the trend, e.g. "vs last month". */
    trendLabel?: string;
    /** A rise is bad and a fall is good, e.g. for returns or response time: swaps the trend colors. */
    invertTrend?: boolean;
    /** Values for a small line under the number, oldest first. */
    sparkline?: number[];
    /** Color of the sparkline. Defaults to `'primary'`. */
    sparklineColor?: JtProgressColor;
    /** `outlined` (border, default), `elevated` (shadow) or `flat`, as for `JtCard`. */
    variant?: JtCardVariant;
    /** Show skeletons instead of the number while it loads. */
    loading?: boolean;
  }>(),
  {
    value: null,
    format: undefined,
    trend: null,
    sparklineColor: 'primary',
    variant: undefined,
    loading: false,
  },
);

defineSlots<{
  label?: () => unknown;
  icon?: () => unknown;
  value?: (props: { formatted: string }) => unknown;
  footer?: () => unknown;
}>();

const config = useJtConfig();
const pick = useDefaults('JtStatCard');
const variant = computed(() => pick<JtCardVariant>('variant', props.variant, 'outlined'));
const format = computed(() => pick<JtStatFormat>('format', props.format, 'number'));

const labelId = `${useId()}-label`;

function grouped(value: number, precision: number): string {
  const { thousands, decimal } = config.locale.money;
  return formatMoney(value, { thousands, decimal, precision });
}

const formatted = computed(() => {
  const value = props.value;
  if (value === null || value === undefined || value === '') return '\u2013';
  if (typeof value === 'string') return value;
  const f = format.value;
  if (typeof f === 'function') return f(value);
  if (f === 'money') {
    const money = config.locale.money;
    const amount = formatMoney(value, { ...money, precision: props.precision ?? money.precision });
    return `${money.symbol}${amount}`;
  }
  if (f === 'percent') return `${grouped(value, props.precision ?? 1)}%`;
  return grouped(value, props.precision ?? 0);
});

const hasTrend = computed(() => typeof props.trend === 'number' && !Number.isNaN(props.trend));
const direction = computed(() =>
  !hasTrend.value || props.trend === 0 ? 'flat' : props.trend! > 0 ? 'up' : 'down',
);
const tone = computed(() => {
  if (direction.value === 'flat') return 'neutral';
  const good = (direction.value === 'up') !== props.invertTrend;
  return good ? 'good' : 'bad';
});
const directionText = computed(() =>
  direction.value === 'up' ? 'Up' : direction.value === 'down' ? 'Down' : 'No change',
);
const trendText = computed(() => {
  if (!hasTrend.value) return '';
  const sign = props.trend! > 0 ? '+' : props.trend! < 0 ? '-' : '';
  return `${sign}${grouped(Math.abs(props.trend!), 1)}%`;
});

/** Line and area paths of the sparkline in a 100 x 32 box, with a little room at the edges. */
const spark = computed(() => {
  const values = (props.sparkline ?? []).filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 100;
    const y = 30 - ((v - min) / span) * 28;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const line = `M${points.join('L')}`;
  return { line, area: `${line}L100,32L0,32Z` };
});
</script>
