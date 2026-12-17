<template>
  <div class="chart-bars-demo">
    <JtChart
      type="bar"
      stacked
      :height="260"
      :labels="['Mon', 'Tue', 'Wed', 'Thu', 'Fri']"
      :datasets="[
        { label: 'Picked', data: [120, 150, 130, 170, 160] },
        { label: 'Packed', data: [80, 95, 90, 110, 120], color: 'info' },
        { label: 'Late', data: [6, 4, 9, 3, 5], color: 'danger' },
      ]"
      label="Warehouse output per day"
    />
    <JtChart
      type="doughnut"
      :height="260"
      :labels="['Card', 'Bank transfer', 'Cash', 'Wallet']"
      :datasets="[{ label: 'Payments', data: [54, 23, 9, 14] }]"
      label="Payment methods"
    />
  </div>
</template>

<script setup lang="ts">
import { JtChart } from '@james-tanuwidjaja/vue3-components';
</script>

<style scoped>
.chart-bars-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: 1.5rem;
}
</style>
