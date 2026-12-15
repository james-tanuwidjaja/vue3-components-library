<template>
  <div
    ref="root"
    class="jt-toast"
    :class="color ? `jt-toast--${color}` : ''"
    :role="urgent ? 'alert' : 'status'"
    aria-atomic="true"
    @pointerenter="onPointerEnter"
    @pointerleave="setHovered(false)"
    @focusin="setFocused(true)"
    @focusout="onFocusOut"
  >
    <span v-if="loading" class="jt-spinner jt-toast__icon" aria-hidden="true"></span>
    <JtStatusIcon v-else-if="icon" :color="color" class="jt-toast__icon" />

    <div class="jt-toast__content">
      <div v-if="title || $slots.title" class="jt-toast__title">
        <slot name="title">{{ title }}</slot>
      </div>
      <div class="jt-toast__message">
        <slot>{{ message }}</slot>
      </div>
    </div>

    <button v-if="action" type="button" class="jt-toast__action" @click="emit('close', 'action')">
      {{ action }}
    </button>
    <button
      v-if="closable"
      type="button"
      class="jt-toast__close"
      aria-label="Close"
      @click="emit('close', 'close')"
    >
      &times;
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import JtStatusIcon from '../internal/JtStatusIcon.vue';
import type { JtToastCloseReason, JtToastColor } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The message. The default slot replaces it. */
    message?: string;
    /** Bold line above the message. */
    title?: string;
    /** Semantic color. Leave it out for a neutral toast. */
    color?: JtToastColor;
    /** Milliseconds before it emits `close` with `'timeout'`; `0` never times out. */
    duration?: number;
    /** Label of an action button; clicking it emits `close` with `'action'`. */
    action?: string;
    /** Show the close (x) button. */
    closable?: boolean;
    /** Show the icon for `success`, `info`, `warning` and `danger`. */
    icon?: boolean;
    /** Show a spinner in place of the icon. */
    loading?: boolean;
  }>(),
  {
    message: undefined,
    title: undefined,
    color: undefined,
    duration: 0,
    action: undefined,
    closable: true,
    icon: true,
    loading: false,
  },
);

const emit = defineEmits<{ close: [reason: Exclude<JtToastCloseReason, 'dismiss'>] }>();

const root = ref<HTMLElement | null>(null);

// Warnings and errors interrupt screen readers; everything else waits its turn.
const urgent = computed(() => props.color === 'danger' || props.color === 'warning');

// The timer pauses while the pointer is over the toast or focus is inside it.
let timer: ReturnType<typeof setTimeout> | undefined;
let remaining = 0;
let startedAt = 0;
let hovered = false;
let focused = false;

function stop(): void {
  if (timer === undefined) return;
  clearTimeout(timer);
  timer = undefined;
  remaining -= Date.now() - startedAt;
}

function run(): void {
  if (timer !== undefined || hovered || focused || props.duration <= 0 || remaining <= 0) return;
  startedAt = Date.now();
  timer = setTimeout(() => {
    timer = undefined;
    emit('close', 'timeout');
  }, remaining);
}

function restart(): void {
  stop();
  remaining = props.duration;
  run();
}

function sync(): void {
  if (hovered || focused) stop();
  else run();
}

function setHovered(value: boolean): void {
  hovered = value;
  sync();
}

// A tap sends a touch pointer and no matching leave, which would pause the toast for good.
function onPointerEnter(event: PointerEvent): void {
  if (event.pointerType !== 'touch') setHovered(true);
}

function setFocused(value: boolean): void {
  focused = value;
  sync();
}

function onFocusOut(event: FocusEvent): void {
  setFocused(!!root.value?.contains(event.relatedTarget as Node | null));
}

// New content gets the full duration again, e.g. "Saving..." turning into "Saved".
watch(
  () => [props.message, props.title, props.color, props.duration, props.loading, props.action],
  restart,
);

onMounted(restart);
onBeforeUnmount(() => {
  if (timer !== undefined) clearTimeout(timer);
});
</script>
