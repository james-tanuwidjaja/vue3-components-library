<template>
  <div
    class="jt-sortable"
    :class="{ 'jt-sortable--active': activeKey !== null, 'jt-sortable--disabled': disabled }"
  >
    <ol
      ref="listEl"
      class="jt-sortable__list"
      :aria-label="label"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="cancel"
    >
      <li
        v-for="(item, index) in view"
        :key="keyOf(item, index)"
        :ref="(el) => setItemEl(keyOf(item, index), el)"
        class="jt-sortable__item"
        :class="{ 'jt-sortable__item--lifted': activeKey === keyOf(item, index) }"
        :tabindex="!handle && !disabled ? 0 : undefined"
        :aria-label="!handle ? itemLabel(item, index) : undefined"
        @pointerdown="!handle && onPointerDown($event, item, index)"
        @keydown="!handle && onKeydown($event, item, index)"
        @blur="!handle && onBlur()"
      >
        <button
          v-if="handle"
          :ref="(el) => setHandleEl(keyOf(item, index), el)"
          type="button"
          class="jt-sortable__handle"
          :aria-label="itemLabel(item, index)"
          :aria-pressed="activeKey === keyOf(item, index)"
          :disabled="disabled"
          @pointerdown="onPointerDown($event, item, index)"
          @keydown="onKeydown($event, item, index)"
          @blur="onBlur"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="9" cy="6" r="1.6" />
            <circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" />
            <circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" />
            <circle cx="15" cy="18" r="1.6" />
          </svg>
        </button>
        <div class="jt-sortable__content">
          <slot
            name="item"
            :item="item"
            :index="index"
            :dragging="activeKey === keyOf(item, index)"
          >
            {{ titleOf(item) }}
          </slot>
        </div>
      </li>
    </ol>
    <div class="jt-sortable__status" aria-live="assertive">{{ announcement }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, type ComponentPublicInstance } from 'vue';

import type { JtSortableMoveEvent } from '@/types';

type Key = string | number;

const props = withDefaults(
  defineProps<{
    /** The items, in order (`v-model`). Dropping an item emits the reordered array. */
    modelValue?: any[];
    /** Property (or function) that gives each item a stable key. Defaults to `'id'`. */
    itemKey?: string | ((item: any) => Key);
    /** Property (or function) with the item's name, shown without an `#item` slot and announced while moving. */
    itemTitle?: string | ((item: any) => string);
    /**
     * Drag only by the grip button (default). With `false` the whole card is the handle and
     * takes focus itself; buttons, links and fields inside it keep working.
     */
    handle?: boolean;
    /** Turns dragging and keyboard moves off. */
    disabled?: boolean;
    /** Accessible name of the list. */
    label?: string;
    /** First words of each grip's accessible name, followed by the item's title and position. */
    handleLabel?: string;
  }>(),
  {
    modelValue: () => [],
    itemKey: 'id',
    itemTitle: 'title',
    handle: true,
    disabled: false,
    handleLabel: 'Move',
  },
);

const emit = defineEmits<{
  'update:modelValue': [items: any[]];
  move: [event: JtSortableMoveEvent];
}>();

defineSlots<{
  item?: (props: { item: any; index: number; dragging: boolean }) => unknown;
}>();

/** Pixels the pointer must travel before a press becomes a drag, so a click stays a click. */
const DRAG_THRESHOLD = 4;

const listEl = ref<HTMLOListElement>();
const itemEls = new Map<Key, HTMLElement>();
const handleEls = new Map<Key, HTMLElement>();

/** The order shown while an item is being moved; `null` when nothing is moving. */
const preview = ref<any[] | null>(null);
const activeKey = ref<Key | null>(null);
const announcement = ref('');

let pending: { key: Key; x: number; y: number; pointerId: number } | null = null;
let dragging = false;
let startIndex = -1;
let refocusing = false;

const view = computed(() => preview.value ?? props.modelValue);

function keyOf(item: any, index: number): Key {
  if (typeof props.itemKey === 'function') return props.itemKey(item);
  const key = item && typeof item === 'object' ? item[props.itemKey] : item;
  return key ?? index;
}

function titleOf(item: any): string {
  if (typeof props.itemTitle === 'function') return props.itemTitle(item);
  const title = item && typeof item === 'object' ? item[props.itemTitle] : item;
  return title === undefined || title === null ? '' : String(title);
}

function itemLabel(item: any, index: number): string {
  return `${props.handleLabel} ${titleOf(item)}, ${index + 1} of ${view.value.length}`;
}

function toElement(el: Element | ComponentPublicInstance | null): HTMLElement | null {
  return el instanceof HTMLElement ? el : null;
}

function setItemEl(key: Key, el: Element | ComponentPublicInstance | null): void {
  const node = toElement(el);
  if (node) itemEls.set(key, node);
  else itemEls.delete(key);
}

function setHandleEl(key: Key, el: Element | ComponentPublicInstance | null): void {
  const node = toElement(el);
  if (node) handleEls.set(key, node);
  else handleEls.delete(key);
}

function indexOfKey(list: any[], key: Key): number {
  return list.findIndex((item, i) => keyOf(item, i) === key);
}

function lift(key: Key): void {
  preview.value = props.modelValue.slice();
  activeKey.value = key;
  startIndex = indexOfKey(preview.value, key);
}

/** Moves the active item to `to` in the preview order and announces where it is. */
function moveTo(to: number): void {
  if (!preview.value || activeKey.value === null) return;
  const list = preview.value.slice();
  const from = indexOfKey(list, activeKey.value);
  if (from < 0 || to < 0 || to >= list.length || to === from) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
  preview.value = list;
  announcement.value = `${titleOf(item)}, ${to + 1} of ${list.length}`;
  refocus(activeKey.value);
}

/** Keeps focus on the moved item's grip (or card) after the list re-renders. */
function refocus(key: Key): void {
  refocusing = true;
  void nextTick(() => {
    const el = (props.handle ? handleEls : itemEls).get(key);
    if (el && document.activeElement !== el) el.focus();
    refocusing = false;
  });
}

function drop(): void {
  const list = preview.value;
  const key = activeKey.value;
  reset();
  if (!list || key === null) return;
  const to = indexOfKey(list, key);
  const item = list[to];
  announcement.value = `${titleOf(item)} dropped at ${to + 1} of ${list.length}`;
  if (to !== startIndex) {
    emit('update:modelValue', list);
    emit('move', { item, from: startIndex, to });
  }
}

function cancel(): void {
  const key = activeKey.value;
  const wasActive = preview.value !== null;
  reset();
  if (!wasActive || key === null) return;
  const item = props.modelValue[indexOfKey(props.modelValue, key)];
  announcement.value = `${titleOf(item)} put back at ${startIndex + 1}`;
  refocus(key);
}

function reset(): void {
  preview.value = null;
  activeKey.value = null;
  pending = null;
  dragging = false;
}

/* Pointer: mouse, pen and touch ------------------------------------------------------------ */

function onPointerDown(event: PointerEvent, item: any, index: number): void {
  if (props.disabled || event.button !== 0) return;
  // With the whole card as the handle, presses on its own controls stay theirs.
  const target = event.target as HTMLElement | null;
  if (!props.handle && target?.closest('button, a, input, select, textarea, [contenteditable]'))
    return;
  pending = {
    key: keyOf(item, index),
    x: event.clientX,
    y: event.clientY,
    pointerId: event.pointerId,
  };
  listEl.value?.setPointerCapture?.(event.pointerId);
}

function onPointerMove(event: PointerEvent): void {
  if (!pending || event.pointerId !== pending.pointerId) return;
  if (!dragging) {
    if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) < DRAG_THRESHOLD) return;
    dragging = true;
    lift(pending.key);
    event.preventDefault();
  }
  const key = activeKey.value;
  if (key === null || !preview.value) return;
  // The new position is the number of other items whose middle is above the pointer.
  let to = 0;
  for (const [i, item] of preview.value.entries()) {
    const itemKey = keyOf(item, i);
    if (itemKey === key) continue;
    const rect = itemEls.get(itemKey)?.getBoundingClientRect();
    if (rect && event.clientY > rect.top + rect.height / 2) to += 1;
  }
  moveTo(to);
}

function onPointerUp(event: PointerEvent): void {
  if (!pending || event.pointerId !== pending.pointerId) return;
  listEl.value?.releasePointerCapture?.(event.pointerId);
  if (dragging) drop();
  else pending = null;
}

/* Keyboard ---------------------------------------------------------------------------------- */

function onKeydown(event: KeyboardEvent, item: any, index: number): void {
  if (props.disabled || event.target !== event.currentTarget) return;
  const key = keyOf(item, index);
  const active = activeKey.value === key;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (active) drop();
    else {
      lift(key);
      announcement.value = `${titleOf(item)} picked up, ${index + 1} of ${view.value.length}. Use the arrow keys to move it, Space to drop it, Escape to cancel.`;
    }
  } else if (active && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
    event.preventDefault();
    moveTo(index + (event.key === 'ArrowUp' ? -1 : 1));
  } else if (active && (event.key === 'Home' || event.key === 'End')) {
    event.preventDefault();
    moveTo(event.key === 'Home' ? 0 : view.value.length - 1);
  } else if (active && event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    cancel();
  }
}

/** Tabbing away from a picked-up item drops it where it is. */
function onBlur(): void {
  if (refocusing || dragging || activeKey.value === null) return;
  drop();
}
</script>
