<template>
  <div class="ex-view">
    <JtPageHeader title="Movement log" subtitle="Every receipt, pick, transfer and adjustment" />

    <div class="ex-fields">
      <JtSelect
        v-model="type"
        :items="MOVEMENT_TYPES"
        label="Type"
        placeholder="All movements"
        clearable
        density="compact"
      />
      <JtTextField
        v-model="sku"
        label="SKU"
        placeholder="e.g. WH-1004"
        hint="Try WH-9999 for a filter with no results."
        density="compact"
      />
    </div>

    <!-- No height: the app's main area scrolls, and more entries load near its end. -->
    <JtInfiniteScroll ref="scroller" @load="load">
      <ul class="ex-list">
        <li v-for="m in movements" :key="m.id">
          <div class="ex-person">
            <JtTooltip :text="m.type">
              <i
                :class="MOVEMENT_META[m.type].icon"
                style="font-size: 1.25rem; color: var(--color-jt-muted)"
                :aria-label="m.type"
              ></i>
            </JtTooltip>
            <div style="min-width: 0">
              <div>{{ m.name }}</div>
              <div class="ex-muted">{{ m.sku }} &middot; bin {{ m.bin }} &middot; {{ m.by }}</div>
            </div>
          </div>
          <div style="text-align: right; white-space: nowrap">
            <JtStatusChip
              :label="`${MOVEMENT_META[m.type].sign}${m.qty}`"
              :color="MOVEMENT_META[m.type].color"
              size="sm"
            />
            <div class="ex-muted">{{ m.at }}</div>
          </div>
        </li>
      </ul>

      <template #loading>
        <!-- First page: placeholders in the list's shape. Later pages: a small spinner. -->
        <div v-if="!movements.length" style="display: flex; flex-direction: column; gap: 0.75rem">
          <div v-for="n in 5" :key="n" class="ex-person">
            <JtSkeleton variant="circle" :width="24" :height="24" />
            <div style="flex: 1">
              <JtSkeleton variant="text" width="40%" />
              <JtSkeleton variant="text" width="25%" />
            </div>
          </div>
        </div>
        <JtSpinner v-else size="sm" label="Loading more movements" />
      </template>

      <template #empty>
        <JtEmptyState
          v-if="!movements.length"
          type="search"
          size="sm"
          title="No movements"
          description="Nothing matches these filters."
        >
          <template #actions>
            <JtButton size="sm" variant="tonal" @click="clearFilters">Clear filters</JtButton>
          </template>
        </JtEmptyState>
        <span v-else class="ex-muted">That's the whole log.</span>
      </template>
    </JtInfiniteScroll>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue';

import {
  JtButton,
  JtEmptyState,
  JtInfiniteScroll,
  JtPageHeader,
  JtSelect,
  JtSkeleton,
  JtSpinner,
  JtStatusChip,
  JtTextField,
  JtTooltip,
} from '@james-tanuwidjaja/vue3-components';
import type { JtInfiniteScrollLoad } from '@james-tanuwidjaja/vue3-components';

import {
  MOVEMENT_META,
  MOVEMENT_TYPES,
  fetchMovements,
  type Movement,
  type MovementType,
} from './data';

const PAGE = 12;
const type = ref<MovementType | null>(null);
const sku = ref('');
const movements = ref<Movement[]>([]);
const scroller = useTemplateRef<InstanceType<typeof JtInfiniteScroll>>('scroller');

// Bumped when the filters change, so a page that was still loading for the old filters is dropped.
let generation = 0;

async function load({ done }: JtInfiniteScrollLoad): Promise<void> {
  const mine = generation;
  const next = await fetchMovements(type.value, sku.value, movements.value.length, PAGE);
  if (mine !== generation) return;
  movements.value.push(...next);
  done(next.length < PAGE ? 'empty' : 'ok');
}

function clearFilters(): void {
  type.value = null;
  sku.value = '';
}

// A new filter starts the list over; typing waits for a short pause.
let timer: ReturnType<typeof setTimeout> | undefined;
watch([type, sku], () => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    generation++;
    movements.value = [];
    await nextTick();
    scroller.value?.reset();
  }, 300);
});
</script>
