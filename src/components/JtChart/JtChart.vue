<template>
  <figure class="jt-chart" :style="{ height: toCss(height) }">
    <canvas
      v-show="library"
      ref="canvasEl"
      class="jt-chart__canvas"
      role="img"
      :aria-label="label"
    />
    <p v-if="!library" class="jt-chart__missing">
      JtChart needs Chart.js: pass its Chart class to createJt({ chart }) or to the library prop.
    </p>
    <table v-if="labels.length" class="jt-chart__table">
      <caption v-if="label">{{ label }}</caption>
      <thead>
        <tr>
          <th scope="col"></th>
          <th v-for="(set, i) in datasets" :key="i" scope="col">{{ set.label }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(name, row) in labels" :key="row">
          <th scope="row">{{ name }}</th>
          <td v-for="(set, i) in datasets" :key="i">{{ set.data[row] ?? '' }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

import { useJtConfig } from '@/composables';
import type {
  JtChartDataset,
  JtChartInstance,
  JtChartLibrary,
  JtChartPointClickEvent,
  JtChartType,
} from '@/types';

const props = withDefaults(
  defineProps<{
    /** `line`, `area`, `bar`, `pie` or `doughnut`. Defaults to `'line'`. */
    type?: JtChartType;
    /** One label per point, e.g. month names. */
    labels?: (string | number)[];
    /** The series to draw. */
    datasets?: JtChartDataset[];
    /** Height of the chart: a number of pixels or any CSS length. Defaults to `300`. */
    height?: number | string;
    /** Show the legend. By default it shows for more than one series, and always for `pie` and `doughnut`. */
    legend?: boolean;
    /** Stack the series of a `bar`, `line` or `area` chart. */
    stacked?: boolean;
    /** Draw a `bar` chart's bars sideways. */
    horizontal?: boolean;
    /** Accessible name of the chart. The values are also in a table that only screen readers read. */
    label?: string;
    /** Chart.js options merged over the ones `JtChart` sets, for anything else. */
    options?: Record<string, unknown>;
    /** The Chart.js `Chart` class, when you don't pass it to `createJt({ chart })`. */
    library?: JtChartLibrary;
  }>(),
  {
    type: 'line',
    labels: () => [],
    datasets: () => [],
    height: 300,
    legend: undefined,
    stacked: false,
    horizontal: false,
  },
);

const emit = defineEmits<{ 'point-click': [event: JtChartPointClickEvent] }>();

const PALETTE = ['primary', 'info', 'success', 'warning', 'danger', 'secondary'];

const config = useJtConfig();
const library = computed(() => props.library ?? config.chart);

const canvasEl = ref<HTMLCanvasElement>();
const chart = shallowRef<JtChartInstance | null>(null);
/** Bumped when the theme changes, so the colors are read again. */
const themeVersion = ref(0);
let observer: MutationObserver | null = null;

function toCss(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Deep-merges `extra` over `base`; arrays and other values in `extra` replace those in `base`. */
function merge(base: Record<string, unknown>, extra?: Record<string, unknown>) {
  if (!extra) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    out[key] = isPlainObject(value) && isPlainObject(out[key]) ? merge(out[key], value) : value;
  }
  return out;
}

/** Reads a theme token, resolved to a color Chart.js can parse, from the chart's own element. */
function token(name: string, fallback: string): string {
  const el = canvasEl.value;
  if (!el || typeof getComputedStyle !== 'function') return fallback;
  return getComputedStyle(el).getPropertyValue(`--color-jt-${name}`).trim() || fallback;
}

/** `color` at `alpha`, for area fills and bar backgrounds. Hex and rgb() colors only; others stay solid. */
function withAlpha(color: string, alpha: number): string {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const rgb = /^rgba?\(([^)]+)\)$/i.exec(color);
  if (rgb) {
    const [r, g, b] = rgb[1].split(/[\s,/]+/);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return color;
}

function seriesColor(set: JtChartDataset, index: number): string {
  const name = set.color ?? PALETTE[index % PALETTE.length];
  return PALETTE.includes(name) ? token(name, '#0a6cff') : name;
}

const isRound = computed(() => props.type === 'pie' || props.type === 'doughnut');

function buildData() {
  const round = isRound.value;
  return {
    labels: [...props.labels],
    datasets: props.datasets.map((set, i) => {
      const color = seriesColor(set, i);
      let base: Record<string, unknown>;
      if (round) {
        // A round chart colors each slice; one series is the usual case.
        const colors = props.labels.map((_, n) => token(PALETTE[n % PALETTE.length], '#0a6cff'));
        base = {
          backgroundColor: colors,
          borderColor: token('surface', '#ffffff'),
          borderWidth: 2,
        };
      } else if (props.type === 'bar') {
        base = {
          backgroundColor: withAlpha(color, 0.85),
          borderColor: color,
          borderRadius: 4,
          maxBarThickness: 40,
        };
      } else {
        base = {
          borderColor: color,
          backgroundColor: withAlpha(color, props.type === 'area' ? 0.15 : 1),
          fill: props.type === 'area' ? (props.stacked && i > 0 ? '-1' : 'origin') : false,
          tension: 0.3,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: color,
        };
      }
      return merge({ label: set.label, data: [...set.data], ...base }, set.options);
    }),
  };
}

function buildOptions() {
  void themeVersion.value;
  const text = token('muted', '#71717a');
  const grid = token('border', '#e4e4e7');
  const round = isRound.value;
  const showLegend = props.legend ?? (round || props.datasets.length > 1);
  const axis = (stacked: boolean, isValue: boolean) => ({
    stacked,
    beginAtZero: isValue,
    grid: { color: grid, display: isValue, drawTicks: false },
    border: { display: false },
    ticks: { color: text, padding: 8 },
  });
  const valueAxis = props.horizontal && props.type === 'bar' ? 'x' : 'y';
  const base: Record<string, unknown> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: props.horizontal && props.type === 'bar' ? 'y' : 'x',
    interaction: round ? undefined : { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: showLegend,
        position: round ? 'right' : 'bottom',
        labels: { color: text, usePointStyle: true, boxWidth: 8, boxHeight: 8 },
      },
      tooltip: { usePointStyle: true, boxPadding: 4 },
    },
    scales: round
      ? undefined
      : {
          x: axis(props.stacked, valueAxis === 'x'),
          y: axis(props.stacked, valueAxis === 'y'),
        },
    onClick: (event: { native: Event | null }) => {
      const instance = chart.value;
      if (!instance || !event.native) return;
      const [hit] = instance.getElementsAtEventForMode(
        event.native,
        'nearest',
        { intersect: true },
        false,
      );
      if (!hit) return;
      emit('point-click', {
        datasetIndex: hit.datasetIndex,
        index: hit.index,
        label: props.labels[hit.index],
        value: props.datasets[hit.datasetIndex]?.data[hit.index] ?? null,
      });
    },
  };
  return merge(base, props.options);
}

function chartType(): string {
  return props.type === 'area' ? 'line' : props.type;
}

function create(): void {
  destroy();
  const Chart = library.value;
  if (!Chart || !canvasEl.value) return;
  chart.value = new Chart(canvasEl.value, {
    type: chartType(),
    data: buildData(),
    options: buildOptions(),
  });
}

function destroy(): void {
  chart.value?.destroy();
  chart.value = null;
}

function update(): void {
  if (!chart.value) return create();
  chart.value.data = buildData();
  chart.value.options = buildOptions();
  chart.value.update();
}

watch([() => props.type, library], create);
watch(
  () => [
    props.labels,
    props.datasets,
    props.stacked,
    props.horizontal,
    props.legend,
    props.options,
    themeVersion.value,
  ],
  update,
  { deep: true },
);

onMounted(() => {
  create();
  // Light and dark themes switch by a class on <html>; read the colors again when it changes.
  if (typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver(() => {
      themeVersion.value += 1;
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
  destroy();
});

defineExpose({
  /** The Chart.js instance, for anything the props don't cover. */
  chart,
});
</script>
