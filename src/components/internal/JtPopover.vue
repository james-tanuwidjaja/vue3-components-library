<template>
  <div ref="referenceRef" class="jt-popover__reference">
    <slot name="reference" />
  </div>

  <Teleport to="body">
    <div v-if="open" ref="floatingRef" class="jt-popover__panel" :style="floatingStyles">
      <slot />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { inject, onBeforeUnmount, provide, ref, toRef } from 'vue';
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
import { JT_POPOVER_KEY, type JtPopoverParent } from '@/constants';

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
