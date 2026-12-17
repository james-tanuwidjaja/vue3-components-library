<template>
  <div class="stat-demo">
    <JtStatCard
      label="Revenue"
      :value="84210.5"
      format="money"
      :trend="12.4"
      trend-label="vs last month"
      :sparkline="[52, 58, 55, 61, 66, 63, 72, 78, 74, 84]"
    >
      <template #icon><i class="mdi mdi-cash-multiple" /></template>
    </JtStatCard>
    <JtStatCard
      label="Orders"
      :value="1284"
      :trend="3.1"
      trend-label="vs yesterday"
      :sparkline="[40, 42, 38, 45, 47, 44, 49]"
      sparkline-color="info"
    >
      <template #icon><i class="mdi mdi-cart-outline" /></template>
    </JtStatCard>
    <JtStatCard
      label="Return rate"
      :value="2.84"
      format="percent"
      :trend="0.6"
      invert-trend
      trend-label="vs last week"
      :sparkline="[2.1, 2.3, 2.2, 2.5, 2.6, 2.9, 2.84]"
      sparkline-color="danger"
    />
    <JtStatCard
      label="Avg. pick time"
      :value="94"
      :format="(s: number) => `${Math.floor(s / 60)}m ${s % 60}s`"
      :trend="-8"
      invert-trend
      trend-label="faster than last week"
      variant="elevated"
    >
      <template #footer>Target: under 2 minutes</template>
    </JtStatCard>
  </div>
</template>

<script setup lang="ts">
import { JtStatCard } from '@james-tanuwidjaja/vue3-components';
</script>

<style scoped>
.stat-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem;
}
</style>
