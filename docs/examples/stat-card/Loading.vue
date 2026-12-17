<template>
  <div class="doc-stack">
    <div class="loading-stat-demo">
      <JtStatCard label="Active users" :value="users" :trend="trend" :loading="loading" />
      <JtStatCard label="Open tickets" :value="loading ? null : 17" :loading="loading" />
    </div>
    <div class="doc-row">
      <JtButton size="sm" variant="outlined" :loading="loading" @click="reload">Reload</JtButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { JtButton, JtStatCard } from '@james-tanuwidjaja/vue3-components';

const loading = ref(false);
const users = ref(3412);
const trend = ref(5.2);
let timer: ReturnType<typeof setTimeout> | undefined;

// Stands in for a request to your API.
function reload(): void {
  loading.value = true;
  timer = setTimeout(() => {
    users.value = 3000 + Math.round(Math.random() * 1000);
    trend.value = Math.round((Math.random() * 20 - 10) * 10) / 10;
    loading.value = false;
  }, 1200);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.loading-stat-demo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
</style>
