<template>
  <div class="ex-view">
    <JtPageHeader title="Dashboard" :subtitle="`Good morning, Hana. Here is today, ${TODAY}.`">
      <template #actions>
        <JtButton variant="tonal" @click="emit('navigate', 'orders')">View orders</JtButton>
      </template>
    </JtPageHeader>

    <JtAlert
      v-if="lowStock.length && showAlert"
      color="warning"
      title="Low stock"
      closable
      @close="showAlert = false"
    >
      {{ lowStock.map((p) => `${p.name} (${p.stock})`).join(', ') }} will sell out soon.
      <template #actions>
        <JtButton size="sm" variant="text" @click="emit('navigate', 'products')">
          Restock products
        </JtButton>
      </template>
    </JtAlert>

    <div class="ex-grid ex-grid--stats">
      <JtStatCard
        label="Revenue today"
        :value="data?.revenueToday"
        :format="usd"
        :trend="12.4"
        trend-label="vs last Wednesday"
        :sparkline="data?.revenue.slice(-7)"
        :loading="loading"
      />
      <JtStatCard
        label="Orders today"
        :value="data?.ordersToday"
        :trend="4.5"
        trend-label="vs last Wednesday"
        :loading="loading"
      />
      <JtStatCard
        label="Average order"
        :value="data?.averageOrder"
        :format="usd"
        :trend="-1.8"
        trend-label="vs last Wednesday"
        :loading="loading"
      />
      <!-- Fewer returns is better, so invert-trend turns the fall green. -->
      <JtStatCard
        label="Return rate"
        :value="data?.returnRate"
        format="percent"
        :trend="-0.6"
        invert-trend
        trend-label="vs last month"
        :loading="loading"
      />
    </div>

    <div class="ex-grid ex-grid--wide">
      <JtCard title="Revenue" subtitle="Last 14 days">
        <JtSkeleton v-if="loading" height="14rem" />
        <JtChart
          v-else-if="data"
          type="area"
          :labels="data.days"
          :datasets="[{ label: 'Revenue', data: data.revenue }]"
          :legend="false"
          height="14rem"
          label="Revenue per day, last 14 days"
        />
      </JtCard>
      <JtCard title="Orders by channel" subtitle="This month">
        <JtSkeleton v-if="loading" height="14rem" />
        <JtChart
          v-else-if="data"
          type="doughnut"
          :labels="CHANNELS.map((c) => c.label)"
          :datasets="[{ label: 'Orders', data: data.byChannel }]"
          height="14rem"
          label="Orders by sales channel this month"
        />
      </JtCard>
    </div>

    <div class="ex-grid ex-grid--wide">
      <JtCard title="Monthly target" :subtitle="month">
        <template v-if="loading">
          <JtSkeleton height="0.5rem" />
          <JtSkeleton variant="text" width="50%" style="margin-top: 0.75rem" />
        </template>
        <template v-else-if="data">
          <JtProgress
            :value="data.monthRevenue"
            :max="data.monthTarget"
            color="success"
            size="lg"
            show-value
            label="Monthly revenue target"
          />
          <p class="ex-muted" style="margin-top: 0.75rem">
            {{ usd(data.monthRevenue) }} of {{ usd(data.monthTarget) }} &middot;
            {{ usd(data.monthTarget - data.monthRevenue) }} to go, 15 days left
          </p>
        </template>
      </JtCard>

      <JtCard title="Team online" subtitle="Support and fulfilment">
        <div class="ex-row">
          <JtAvatarGroup :items="team" :max="5" label="Team members online" />
          <span class="ex-muted">{{ team.length }} people online</span>
        </div>
      </JtCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import {
  JtAlert,
  JtAvatarGroup,
  JtButton,
  JtCard,
  JtChart,
  JtPageHeader,
  JtProgress,
  JtSkeleton,
  JtStatCard,
} from '@james-tanuwidjaja/vue3-components';

import { CHANNELS, TODAY, fetchDashboard, team, usd, type Product } from './data';

const props = defineProps<{ products: Product[] }>();
const emit = defineEmits<{ navigate: [view: 'orders' | 'products'] }>();

const month = new Date(`${TODAY}T00:00:00`).toLocaleDateString('en', {
  month: 'long',
  year: 'numeric',
});

const loading = ref(true);
const data = ref<Awaited<ReturnType<typeof fetchDashboard>>>();
const showAlert = ref(true);

onMounted(async () => {
  data.value = await fetchDashboard();
  loading.value = false;
});

const lowStock = computed(() => props.products.filter((p) => p.active && p.stock < 10));
</script>
