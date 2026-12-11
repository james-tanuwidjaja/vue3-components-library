<template>
  <Teleport to="body">
    <!-- Every region is always rendered so the last toast in it can animate out. -->
    <TransitionGroup
      v-for="region in POSITIONS"
      :key="region"
      tag="div"
      name="jt-toast"
      class="jt-toast-region"
      :class="`jt-toast-region--${region}`"
    >
      <JtToast
        v-for="entry in toastsAt(region)"
        :key="entry.id"
        :message="entry.message"
        :title="entry.options.title"
        :color="entry.options.color"
        :duration="entry.options.duration ?? duration"
        :action="entry.options.action"
        :closable="entry.options.closable ?? true"
        :icon="entry.options.icon ?? true"
        :loading="entry.options.loading ?? false"
        @close="(reason) => closeToast(entry.id, reason)"
      />
    </TransitionGroup>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';

import JtToast from '../JtToast/JtToast.vue';
import { closeToast, toastStack, useDefaults } from '@/composables';
import type { JtToastEntry, JtToastPosition } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Where toasts appear when `notify()` doesn't say. */
    position?: JtToastPosition;
    /** Milliseconds before a toast closes when `notify()` doesn't say; `0` keeps toasts until closed. */
    duration?: number;
    /** Most toasts shown at one position; a new one over the limit closes the oldest. */
    max?: number;
  }>(),
  { position: undefined, duration: undefined, max: undefined },
);

const POSITIONS: JtToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const pick = useDefaults('JtToastProvider');
const position = computed(() => pick<JtToastPosition>('position', props.position, 'top-right'));
const duration = computed(() => pick<number>('duration', props.duration, 4000));
const max = computed(() => pick<number>('max', props.max, 5));

function positionOf(entry: JtToastEntry): JtToastPosition {
  return entry.options.position ?? position.value;
}

/** Oldest first. Top regions show the newest toast on top, bottom regions at the bottom. */
function queuedAt(region: JtToastPosition): JtToastEntry[] {
  return toastStack.filter((entry) => positionOf(entry) === region);
}

function toastsAt(region: JtToastPosition): JtToastEntry[] {
  const list = queuedAt(region);
  return region.startsWith('top') ? list.reverse() : list;
}

function enforceMax(): void {
  if (max.value <= 0) return;
  for (const region of POSITIONS) {
    const list = queuedAt(region);
    for (const entry of list.slice(0, Math.max(0, list.length - max.value))) {
      closeToast(entry.id, 'dismiss');
    }
  }
}

watch([() => toastStack.map((entry) => entry.id), max, position], enforceMax, {
  immediate: true,
});
</script>
