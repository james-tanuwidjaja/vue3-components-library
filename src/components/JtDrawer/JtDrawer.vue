<template>
  <Teleport to="body">
    <Transition name="jt-drawer">
      <div
        v-if="open"
        class="jt-drawer-root"
        :class="{ 'jt-drawer-root--modal': modal }"
        :style="{ zIndex }"
      >
        <div v-if="modal" class="jt-drawer__overlay" @click="requestClose('backdrop')" />
        <aside
          ref="panelRef"
          class="jt-drawer"
          :class="`jt-drawer--${side}`"
          :style="{ width }"
          role="dialog"
          :aria-modal="modal ? 'true' : undefined"
          :aria-labelledby="hasTitle() ? titleId : undefined"
          tabindex="-1"
        >
          <header v-if="hasHeader()" class="jt-drawer__header">
            <div v-if="hasTitle()" :id="titleId" class="jt-drawer__title">
              <slot name="title">{{ title }}</slot>
            </div>
            <div v-if="$slots.actions" class="jt-drawer__actions">
              <slot name="actions" :close="closeFromSlot" />
            </div>
            <button
              v-if="!hideClose"
              type="button"
              class="jt-drawer__close"
              aria-label="Close"
              @click="requestClose('close')"
            >
              &times;
            </button>
          </header>

          <div class="jt-drawer__body"><slot :close="closeFromSlot" /></div>

          <footer v-if="$slots.footer" class="jt-drawer__footer">
            <slot name="footer" :close="closeFromSlot" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts">
// Open drawers, oldest first. Esc and the focus trap only act on the newest one.
const openDrawers: symbol[] = [];
// A drawer opened from another one renders above it.
const BASE_Z_INDEX = 46;
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref, useId, watch } from 'vue';

import { JT_LAYER_KEY } from '@/constants';
import { dialogStack, useDefaults } from '@/composables';
import { getFocusableElements, lockScroll, trapTabKey } from '@/utils';
import type { JtDrawerBeforeClose, JtDrawerCloseReason, JtDrawerSide } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Whether the drawer is open (`v-model:open`). */
    open?: boolean;
    /** Heading in the drawer's header. The `title` slot replaces it. */
    title?: string;
    /** Edge it slides in from: `right` (default) or `left`. */
    side?: JtDrawerSide;
    /** Panel width (CSS), e.g. `'32rem'` or `'50vw'`. Never wider than the screen. */
    width?: string;
    /**
     * `true` (default): dims the page, stops it from scrolling and keeps Tab inside the drawer.
     * `false`: the page stays usable, e.g. to pick another row while the drawer shows one.
     */
    modal?: boolean;
    /** Clicking the dimmed page and pressing Esc don't close it; the x button still does. */
    persistent?: boolean;
    /** Hide the header's x button. */
    hideClose?: boolean;
    /**
     * Called before the drawer closes itself (x, Esc, backdrop or `close()`). Return `false`, or
     * a promise of `false`, to keep it open, e.g. after asking about unsaved changes.
     */
    beforeClose?: JtDrawerBeforeClose;
  }>(),
  {
    open: false,
    title: undefined,
    side: undefined,
    width: undefined,
    modal: true,
    persistent: false,
    hideClose: false,
    beforeClose: undefined,
  },
);

const emit = defineEmits<{
  'update:open': [open: boolean];
  /** The drawer closed itself; `reason` says how. Not emitted when you set `open` to `false`. */
  close: [reason: JtDrawerCloseReason];
}>();

const slots = defineSlots<{
  default?: (props: { close: () => Promise<boolean> }) => unknown;
  title?: () => unknown;
  actions?: (props: { close: () => Promise<boolean> }) => unknown;
  footer?: (props: { close: () => Promise<boolean> }) => unknown;
}>();

const pick = useDefaults('JtDrawer');
const side = computed(() => pick<JtDrawerSide>('side', props.side, 'right'));
const width = computed(() => pick<string | undefined>('width', props.width, undefined));

const titleId = `${useId()}-title`;
const panelRef = ref<HTMLElement | null>(null);
const zIndex = ref(BASE_Z_INDEX);
// Popovers and tooltips inside the drawer open above it, even when drawers are stacked.
provide(JT_LAYER_KEY, () => zIndex.value);

// Functions, not computeds: slots aren't reactive, and the template re-runs these on render.
function hasTitle(): boolean {
  return Boolean(props.title || slots.title);
}

function hasHeader(): boolean {
  return hasTitle() || Boolean(slots.actions) || !props.hideClose;
}

/* Open state: listeners, scroll lock and focus ------------------------------------------- */

const token = Symbol('JtDrawer');
let active = false;
let releaseScroll: (() => void) | null = null;
let returnFocusTo: HTMLElement | null = null;

const isTop = () => openDrawers[openDrawers.length - 1] === token;

function syncScrollLock(): void {
  if (active && props.modal && !releaseScroll) releaseScroll = lockScroll();
  else if ((!active || !props.modal) && releaseScroll) {
    releaseScroll();
    releaseScroll = null;
  }
}

async function activate(): Promise<void> {
  // Server rendering: nothing to lock or focus.
  if (active || typeof document === 'undefined') return;
  active = true;
  openDrawers.push(token);
  zIndex.value = BASE_Z_INDEX + (openDrawers.length - 1) * 2;
  returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.addEventListener('keydown', onKeydown);
  syncScrollLock();

  await nextTick();
  const panel = panelRef.value;
  if (!active || !panel) return;
  const target =
    panel.querySelector<HTMLElement>('[autofocus]') ??
    getFocusableElements(panel).find((element) => !element.classList.contains('jt-drawer__close'));
  (target ?? panel).focus();
}

function deactivate(): void {
  if (!active) return;
  active = false;
  const index = openDrawers.indexOf(token);
  if (index !== -1) openDrawers.splice(index, 1);
  document.removeEventListener('keydown', onKeydown);
  syncScrollLock();

  // Give focus back to what opened the drawer, unless the user has moved on to something else.
  const focused = document.activeElement;
  const focusWasInside =
    !focused || focused === document.body || !!panelRef.value?.contains(focused);
  if (focusWasInside && returnFocusTo?.isConnected) returnFocusTo.focus();
  returnFocusTo = null;
}

watch(
  () => props.open,
  (open) => {
    if (open) void activate();
    else deactivate();
  },
  { immediate: true },
);
watch(() => props.modal, syncScrollLock);
onBeforeUnmount(deactivate);

/* Keyboard ------------------------------------------------------------------------------- */

// Panels teleported out of the drawer (a select's list, a date picker, a dialog) keep their
// own keyboard handling.
const OWN_OVERLAYS = '.jt-popover__panel, .jt-dialog__overlay, .jt-toast-region';

function onKeydown(event: KeyboardEvent): void {
  // A dialog opened over the drawer (such as an unsaved-changes confirm) handles its own keys.
  if (!isTop() || dialogStack.length > 0) return;

  if (event.key === 'Escape') {
    // Another component (an open select) already used this Esc.
    if (event.defaultPrevented) return;
    void requestClose('escape');
    return;
  }

  if (event.key === 'Tab' && props.modal && panelRef.value) {
    const focused = document.activeElement;
    if (focused instanceof Element && focused.closest(OWN_OVERLAYS)) return;
    trapTabKey(event, panelRef.value);
  }
}

/* Closing -------------------------------------------------------------------------------- */

let closing = false;

/** Closes the drawer unless `persistent` or `beforeClose` stops it; resolves whether it closed. */
async function requestClose(reason: JtDrawerCloseReason): Promise<boolean> {
  if (!props.open || closing) return false;
  if (props.persistent && (reason === 'backdrop' || reason === 'escape')) return false;

  if (props.beforeClose) {
    closing = true;
    let allowed = false;
    try {
      allowed = (await props.beforeClose(reason)) !== false;
    } catch {
      allowed = false;
    } finally {
      closing = false;
    }
    if (!allowed) return false;
  }

  emit('update:open', false);
  emit('close', reason);
  return true;
}

const closeFromSlot = (): Promise<boolean> => requestClose('api');

defineExpose({
  /** Closes the drawer, asking `beforeClose` first. Resolves `true` when it closed. */
  close: closeFromSlot,
});
</script>
