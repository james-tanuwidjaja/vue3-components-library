<template>
  <div class="doc-stack chart-demo">
    <div class="doc-row">
      <JtButton
        v-for="t in types"
        :key="t"
        size="sm"
        :variant="type === t ? 'filled' : 'outlined'"
        @click="type = t"
      >
        {{ t }}
      </JtButton>
    </div>
    <JtChart
      :type="type"
      :labels="months"
      :datasets="datasets"
      label="Orders and returns per month"
      @point-click="picked = $event"
    />
    <p class="chart-demo__log">
      {{ picked ? `${picked.label}: ${picked.value}` : 'Click a point or bar.' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  JtButton,
  JtChart,
  type JtChartDataset,
  type JtChartPointClickEvent,
  type JtChartType,
} from '@james-tanuwidjaja/vue3-components';

const types: JtChartType[] = ['line', 'area', 'bar'];
const type = ref<JtChartType>('area');
const picked = ref<JtChartPointClickEvent | null>(null);

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const datasets: JtChartDataset[] = [
  { label: 'Orders', data: [420, 510, 480, 620, 700, 580, 760, 810, 670, 880, 920, 850] },
  { label: 'Returns', data: [32, 41, 28, 45, 51, 39, 48, 55, 44, 60, 58, 52], color: 'warning' },
];
</script>

<style scoped>
.chart-demo {
  max-width: none;
}
.chart-demo__log {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
