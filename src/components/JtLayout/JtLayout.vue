<template>
  <div
    class="jt-layout"
    :class="{
      'jt-layout--footer-fixed': hasFixedFooter,
      'jt-layout--mobile': mobile,
      'jt-layout--drawer-open': mobile && drawerOpen,
    }"
  >
    <div class="jt-layout__header"><slot name="header" /></div>
    <div class="jt-layout__sidebar"><slot name="sidebar" /></div>
    <!-- On narrow screens the sidebar is a drawer; tapping outside it closes it. -->
    <div
      v-if="mobile && drawerOpen"
      class="jt-layout__backdrop"
      aria-hidden="true"
      @click="setDrawerOpen(false)"
    />
    <main class="jt-layout__main">
      <slot />
      <!-- Static footer: flows after the content and scrolls with it. -->
      <div v-if="$slots.footer && !fixedFooter" class="jt-layout__footer jt-layout__footer--inline">
        <slot name="footer" />
      </div>
    </main>
    <!-- Fixed footer: pinned below the scrolling main area. -->
    <div v-if="hasFixedFooter" class="jt-layout__footer jt-layout__footer--fixed">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  readonly,
  ref,
  toRef,
  useSlots,
  watch,
} from 'vue';

import { JT_LAYOUT_KEY } from '@/constants';
import type { JtLayoutContext } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Sidebar collapsed (rail) state. Supports `v-model:collapsed`; uncontrolled if omitted. */
    collapsed?: boolean;
    /** When collapsed, expand the rail on hover to reveal labels. */
    expandOnHover?: boolean;
    /**
     * Pin the `#footer` slot to the bottom of the viewport (always visible).
     * When `false` (default) the footer flows after the content and scrolls with it.
     */
    fixedFooter?: boolean;
    /**
     * Viewport width in pixels below which the sidebar becomes a drawer: hidden until the header
     * button opens it over the content. `0` keeps the desktop layout at every width.
     */
    mobileBreakpoint?: number;
  }>(),
  { collapsed: undefined, expandOnHover: false, fixedFooter: false, mobileBreakpoint: 768 },
);

const emit = defineEmits<{ 'update:collapsed': [value: boolean] }>();

const slots = useSlots();
const hasFixedFooter = computed(() => props.fixedFooter && !!slots.footer);

const internalCollapsed = ref(false);
const collapsed = computed<boolean>({
  get: () => props.collapsed ?? internalCollapsed.value,
  set: (value) => {
    internalCollapsed.value = value;
    emit('update:collapsed', value);
  },
});

function setCollapsed(value: boolean): void {
  collapsed.value = value;
}

/* Narrow screens ----------------------------------------------------------- */

const mobile = ref(false);
const drawerOpen = ref(false);
let mediaQuery: MediaQueryList | null = null;

function setDrawerOpen(value: boolean): void {
  drawerOpen.value = value;
}

function onMediaChange(): void {
  mobile.value = !!mediaQuery?.matches;
}

// Read the width after mount, so server rendering and the first client render agree.
function watchViewport(): void {
  mediaQuery?.removeEventListener('change', onMediaChange);
  mediaQuery = null;
  if (props.mobileBreakpoint > 0 && typeof window !== 'undefined' && window.matchMedia) {
    mediaQuery = window.matchMedia(`(max-width: ${props.mobileBreakpoint - 0.02}px)`);
    mediaQuery.addEventListener('change', onMediaChange);
  }
  onMediaChange();
}

// Leaving the drawer layout (or entering it) starts with the drawer closed.
watch(mobile, () => setDrawerOpen(false));
watch(() => props.mobileBreakpoint, watchViewport);

function onKeydown(event: KeyboardEvent): void {
  // Skip an Esc another component already used, such as an open select in the sidebar.
  if (event.defaultPrevented) return;
  if (event.key === 'Escape' && mobile.value && drawerOpen.value) setDrawerOpen(false);
}

onMounted(() => {
  watchViewport();
  document.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener('change', onMediaChange);
  document.removeEventListener('keydown', onKeydown);
});

/** Opens or closes the drawer on narrow screens; collapses or expands the rail otherwise. */
function toggle(): void {
  if (mobile.value) setDrawerOpen(!drawerOpen.value);
  else collapsed.value = !collapsed.value;
}

const context: JtLayoutContext = {
  collapsed,
  expandOnHover: toRef(props, 'expandOnHover'),
  toggle,
  setCollapsed,
  mobile: readonly(mobile),
  drawerOpen: readonly(drawerOpen),
  setDrawerOpen,
};

provide(JT_LAYOUT_KEY, context);

defineExpose({ collapsed, toggle, setCollapsed, mobile, drawerOpen, setDrawerOpen });
</script>
