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

    <!-- Stat tiles. A dedicated JtStatCard with trends is on the roadmap. -->
    <div class="ex-grid">
      <JtCard v-for="stat in stats" :key="stat.label">
        <template v-if="loading">
          <JtSkeleton variant="text" width="60%" />
          <JtSkeleton variant="text" height="2rem" width="80%" style="margin-top: 0.5rem" />
        </template>
        <template v-else>
          <div class="ex-stat__label">
            {{ stat.label }}
            <JtTooltip :text="stat.hint">
              <i
                class="mdi mdi-information-outline ex-hint-icon"
                tabindex="0"
                :aria-label="stat.hint"
              ></i>
            </JtTooltip>
          </div>
          <div class="ex-stat__value">{{ stat.value }}</div>
        </template>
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
  JtPageHeader,
  JtProgress,
  JtSkeleton,
  JtTooltip,
} from '@james-tanuwidjaja/vue3-components';

import { TODAY, fetchDashboard, team, usd, type Product } from './data';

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

const stats = computed(() => {
  const d = data.value;
  return [
    {
      label: 'Revenue today',
      value: d ? usd(d.revenueToday) : '',
      hint: 'Paid orders, before refunds',
    },
    { label: 'Orders today', value: d ? String(d.ordersToday) : '', hint: 'Every channel' },
    {
      label: 'Average order',
      value: d ? usd(d.averageOrder) : '',
      hint: 'Revenue / orders, today',
    },
    {
      label: 'Returning customers',
      value: d ? `${Math.round(d.returningShare * 100)}%` : '',
      hint: 'Share of today\u2019s orders from people who ordered before',
    },
  ];
});
</script>
