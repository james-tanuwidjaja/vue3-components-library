<template>
  <div ref="referenceRef" class="jt-popover__reference">
    <slot name="reference" />
  </div>

  <Teleport to="body">
    <div
      v-if="open"
      ref="floatingRef"
      class="jt-popover__panel"
      :style="panelStyles"
      @keydown.esc="onEscape"
    >
      <slot />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, provide, ref, toRef } from 'vue';
import {
  useFloating,
  autoUpdate,
  offset as offsetMiddleware,
  flip,
  shift,
  size,
  type Placement,
} from '@floating-ui/vue';

import { useClickOutside } from '@/composables';
import { JT_LAYER_KEY, JT_POPOVER_KEY, type JtPopoverParent } from '@/constants';

const props = withDefaults(
  defineProps<{
    open: boolean;
    placement?: Placement;
    offset?: number;
    /** Make the panel at least as wide as the reference element. */
    matchWidth?: boolean;
  }>(),
  {
    placement: 'bottom-start',
    offset: 4,
    matchWidth: true,
  },
);

const emit = defineEmits<{ 'update:open': [value: boolean] }>();

const referenceRef = ref<HTMLElement | null>(null);
const floatingRef = ref<HTMLElement | null>(null);

const { floatingStyles } = useFloating(referenceRef, floatingRef, {
  open: toRef(props, 'open'),
  placement: toRef(props, 'placement'),
  whileElementsMounted: autoUpdate,
  middleware: [
    offsetMiddleware(() => props.offset),
    flip({ padding: 8 }),
    shift({ padding: 8 }),
    size({
      padding: 8,
      apply({ rects, elements, availableHeight }) {
        Object.assign(elements.floating.style, {
          maxHeight: `${Math.max(120, availableHeight)}px`,
          minWidth: props.matchWidth ? `${rects.reference.width}px` : '',
        });
      },
    }),
  ],
});

// Inside a dialog or drawer, open one step above it; elsewhere the stylesheet's z-index applies.
const layer = inject(JT_LAYER_KEY, null);
const panelStyles = computed(() =>
  layer ? { ...floatingStyles.value, zIndex: layer() + 1 } : floatingStyles.value,
);

// Esc inside the panel (a calendar day, a filter field) closes it and marks the key as used, so
// an enclosing dialog or drawer stays open. Components that handle Esc themselves call
// preventDefault() first, and this leaves those alone.
function onEscape(event: KeyboardEvent): void {
  if (event.defaultPrevented || !props.open) return;
  event.preventDefault();
  const focusWasInside = floatingRef.value?.contains(document.activeElement);
  emit('update:open', false);
  // Give focus back to the field (its focusable control or input) instead of dropping it.
  if (focusWasInside)
    referenceRef.value?.querySelector<HTMLElement>('[tabindex="0"], input')?.focus();
}

// A popover opened from inside this panel (a time field in a range picker) is teleported to the
// body too, so clicks in it would look like clicks outside and close this one.
const nested = new Set<(target: Node) => boolean>();
const contains = (target: Node): boolean =>
  !!floatingRef.value?.contains(target) || [...nested].some((inNested) => inNested(target));

const parent = inject(JT_POPOVER_KEY, null);
onBeforeUnmount(parent?.addNested(contains) ?? (() => {}));

provide<JtPopoverParent>(JT_POPOVER_KEY, {
  addNested(inNested) {
    nested.add(inNested);
    return () => nested.delete(inNested);
  },
});

useClickOutside([referenceRef, floatingRef], (event) => {
  if (props.open && !contains(event.target as Node)) emit('update:open', false);
});
</script>
