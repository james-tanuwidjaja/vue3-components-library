<template>
  <span
    ref="referenceRef"
    class="jt-tooltip__reference"
    @pointerenter="onPointerEnter"
    @pointerleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
  </span>

  <Teleport to="body">
    <div
      v-if="open && hasContent"
      ref="floatingRef"
      class="jt-tooltip__content"
      :style="contentStyles"
      role="tooltip"
    >
      <slot name="content">{{ text }}</slot>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, inject, ref, toRef, useSlots } from 'vue';
import {
  useFloating,
  autoUpdate,
  offset as offsetMiddleware,
  flip,
  shift,
  type Placement,
} from '@floating-ui/vue';

import { JT_LAYER_KEY } from '@/constants';

const props = withDefaults(
  defineProps<{
    text?: string;
    placement?: Placement;
    offset?: number;
    disabled?: boolean;
  }>(),
  {
    placement: 'top',
    offset: 6,
    disabled: false,
  },
);

const slots = useSlots();
const open = ref(false);
const referenceRef = ref<HTMLElement | null>(null);
const floatingRef = ref<HTMLElement | null>(null);

const hasContent = computed(() => !props.disabled && (!!props.text || !!slots.content));

const { floatingStyles } = useFloating(referenceRef, floatingRef, {
  open,
  placement: toRef(props, 'placement'),
  whileElementsMounted: autoUpdate,
  middleware: [offsetMiddleware(() => props.offset), flip({ padding: 8 }), shift({ padding: 8 })],
});

// Inside a dialog or drawer, show above it and above its popovers (one step up); elsewhere the
// stylesheet's z-index applies.
const layer = inject(JT_LAYER_KEY, null);
const contentStyles = computed(() =>
  layer ? { ...floatingStyles.value, zIndex: layer() + 2 } : floatingStyles.value,
);

function show(): void {
  open.value = true;
}

function hide(): void {
  open.value = false;
}

// Hover shows the tooltip for a mouse or pen. A tap sends a touch pointer and no matching leave,
// which would leave the tooltip stuck open; touch users get it through focus instead.
function onPointerEnter(event: PointerEvent): void {
  if (event.pointerType !== 'touch') show();
}
</script>
