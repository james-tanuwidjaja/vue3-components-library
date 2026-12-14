<template>
  <div
    ref="root"
    class="jt-infinite-scroll"
    :class="{ 'jt-infinite-scroll--box': scrollsItself }"
    :style="boxStyle"
  >
    <slot />

    <div ref="sentinel" class="jt-infinite-scroll__sentinel" aria-hidden="true"></div>

    <div class="jt-infinite-scroll__status" aria-live="polite">
      <slot v-if="status === 'loading'" name="loading">
        <JtSpinner />
      </slot>
      <slot v-else-if="status === 'empty'" name="empty">
        <span v-if="emptyText">{{ emptyText }}</span>
      </slot>
      <slot v-else-if="status === 'error'" name="error" :retry="retry">
        <span>{{ errorText }}</span>
        <JtButton size="sm" variant="text" @click="retry">{{ retryText }}</JtButton>
      </slot>
      <!-- Without IntersectionObserver (very old browsers), loading more is a button press. -->
      <JtButton v-else-if="!supported && !disabled" size="sm" variant="outlined" @click="load">
        {{ loadMoreText }}
      </JtButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';

import JtButton from '../JtButton/JtButton.vue';
import JtSpinner from '../JtSpinner/JtSpinner.vue';
import type { JtInfiniteScrollLoad, JtInfiniteScrollStatus } from '@/types';

const props = withDefaults(
  defineProps<{
    /** How close to the end, in pixels, the next load starts. */
    distance?: number;
    /**
     * Give the component a height (`400` or `'60vh'`) to make it scroll on its own. Without
     * one, the page scrolls and the end of the list is watched in the viewport.
     */
    height?: number | string;
    /** Stop asking for more, e.g. while a filter is being changed. */
    disabled?: boolean;
    /** Shown when `done('empty')` says there is nothing more. `''` shows nothing. */
    emptyText?: string;
    errorText?: string;
    retryText?: string;
    loadMoreText?: string;
  }>(),
  {
    distance: 200,
    height: undefined,
    emptyText: 'No more items',
    errorText: "Couldn't load more items.",
    retryText: 'Try again',
    loadMoreText: 'Load more',
  },
);

const emit = defineEmits<{
  /** Load the next items, then call `done()` with `'ok'`, `'empty'` or `'error'`. */
  load: [payload: JtInfiniteScrollLoad];
}>();

const root = useTemplateRef<HTMLElement>('root');
const sentinel = useTemplateRef<HTMLElement>('sentinel');

const status = ref<JtInfiniteScrollStatus>('idle');
const supported = typeof IntersectionObserver !== 'undefined';
const scrollsItself = computed(() => props.height !== undefined);
const boxStyle = computed(() =>
  scrollsItself.value
    ? { height: typeof props.height === 'number' ? `${props.height}px` : props.height }
    : undefined,
);

let observer: IntersectionObserver | null = null;
let visible = false;
// Each load gets a number; a `done()` from an older load (before reset or unmount) is ignored.
let ticket = 0;

function load(): void {
  if (props.disabled || status.value === 'loading' || status.value === 'empty') return;
  status.value = 'loading';
  const mine = ++ticket;
  emit('load', {
    done: (result = 'ok') => {
      if (mine !== ticket) return;
      status.value = result === 'ok' ? 'idle' : result;
      // The new items may not fill the space yet; if the end is still in view, load again.
      if (result === 'ok') void nextTick(recheck);
    },
  });
}

function recheck(): void {
  if (!observer || !sentinel.value) return;
  // Observing again makes the observer report the end's current visibility right away.
  observer.unobserve(sentinel.value);
  observer.observe(sentinel.value);
}

function connect(): void {
  disconnect();
  if (!supported || !sentinel.value) return;
  observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && status.value === 'idle') load();
    },
    {
      root: scrollsItself.value ? root.value : null,
      rootMargin: `0px 0px ${props.distance}px 0px`,
    },
  );
  observer.observe(sentinel.value);
}

function disconnect(): void {
  observer?.disconnect();
  observer = null;
  visible = false;
}

/** Retry after an error. */
function retry(): void {
  if (status.value !== 'error') return;
  status.value = 'idle';
  load();
}

/** Start over, e.g. after the list was cleared for a new search: loads again from the top. */
function reset(): void {
  ticket++;
  status.value = 'idle';
  if (!props.disabled) void nextTick(connect);
}

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) disconnect();
    else connect();
  },
);
watch(
  () => [props.distance, scrollsItself.value],
  () => !props.disabled && connect(),
);

onMounted(() => {
  if (!props.disabled) connect();
});
onBeforeUnmount(() => {
  ticket++;
  disconnect();
});

defineExpose({ reset, retry, load, status, isVisible: () => visible });
</script>
