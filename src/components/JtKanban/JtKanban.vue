<template>
  <div
    ref="boardEl"
    class="jt-kanban"
    :class="{ 'jt-kanban--dragging': dragging, 'jt-kanban--disabled': disabled }"
    :aria-label="label"
    role="group"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="cancel"
  >
    <section
      v-for="column in board"
      :key="column.value"
      class="jt-kanban__column"
      :class="{
        'jt-kanban__column--over': target?.column === column.value,
        'jt-kanban__column--blocked': blockedColumn === column.value,
      }"
      :aria-labelledby="`${id}-${column.value}`"
    >
      <header class="jt-kanban__header">
        <slot
          name="column-header"
          :column="column.def"
          :items="column.items"
          :count="column.items.length"
        >
          <span
            class="jt-kanban__dot"
            :style="column.def.color ? { background: colorOf(column.def.color) } : undefined"
            aria-hidden="true"
          />
          <span :id="`${id}-${column.value}`" class="jt-kanban__title">{{ column.def.title }}</span>
          <span class="jt-kanban__count">{{ column.items.length }}</span>
          <span
            v-if="column.def.limit"
            class="jt-kanban__limit"
            :class="{ 'jt-kanban__limit--over': column.items.length > column.def.limit }"
          >
            {{ column.items.length }}/{{ column.def.limit }}
          </span>
        </slot>
      </header>

      <div :ref="(el) => setColumnEl(column.value, el)" class="jt-kanban__cards" role="list">
        <template v-for="(item, index) in column.items" :key="keyOf(item)">
          <div
            v-if="target?.column === column.value && target.index === index"
            class="jt-kanban__marker"
            aria-hidden="true"
          />
          <article
            :ref="(el) => setCardEl(keyOf(item), el)"
            class="jt-kanban__card"
            :class="{
              'jt-kanban__card--dragging': dragging && activeKey === keyOf(item),
              'jt-kanban__card--lifted': !dragging && activeKey === keyOf(item),
            }"
            :style="dragging && activeKey === keyOf(item) ? dragStyle : undefined"
            role="listitem"
            :tabindex="disabled ? undefined : 0"
            :aria-label="titleOf(item) || undefined"
            :aria-roledescription="disabled ? undefined : 'Movable card'"
            @pointerdown="onPointerDown($event, item)"
            @click.capture="onCardClick"
            @keydown="onKeydown($event, item)"
            @blur="onBlur"
          >
            <slot
              name="card"
              :item="item"
              :column="column.def"
              :index="index"
              :dragging="activeKey === keyOf(item)"
            >
              <span class="jt-kanban__card-title">{{ titleOf(item) }}</span>
            </slot>
          </article>
        </template>
        <div
          v-if="target?.column === column.value && target.index >= column.items.length"
          class="jt-kanban__marker"
          aria-hidden="true"
        />
        <div
          v-if="column.items.length === 0 && target?.column !== column.value"
          class="jt-kanban__empty"
        >
          <slot name="empty" :column="column.def">{{ emptyText }}</slot>
        </div>
      </div>

      <footer v-if="$slots['column-footer']" class="jt-kanban__footer">
        <slot name="column-footer" :column="column.def" :items="column.items" />
      </footer>
    </section>
    <div class="jt-kanban__status" aria-live="assertive">{{ announcement }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, type ComponentPublicInstance } from 'vue';

import type { JtKanbanCanMove, JtKanbanColumn, JtKanbanMoveEvent } from '@/types';

type Key = string | number;
type ColumnValue = string | number;

const props = withDefaults(
  defineProps<{
    /** All cards, as one flat array (`v-model`), e.g. rows from your API. */
    modelValue?: any[];
    /** The columns, left to right. An item goes in the column whose `value` its `item-column` field holds. */
    columns: JtKanbanColumn[];
    /** Field of each item that holds its column value. Defaults to `'status'`. */
    itemColumn?: string;
    /** Property (or function) that gives each item a stable key. Defaults to `'id'`. */
    itemKey?: string | ((item: any) => Key);
    /** Property (or function) with the card's title, shown without a `#card` slot and announced while moving. */
    itemTitle?: string | ((item: any) => string);
    /** Whether a card may move between two columns. Columns it rules out don't accept the card. */
    canMove?: JtKanbanCanMove;
    /** Turns dragging and keyboard moves off. */
    disabled?: boolean;
    /** Text in an empty column. The `#empty` slot replaces it. */
    emptyText?: string;
    /** Accessible name of the board. */
    label?: string;
  }>(),
  {
    modelValue: () => [],
    itemColumn: 'status',
    itemKey: 'id',
    itemTitle: 'title',
    disabled: false,
    emptyText: 'No cards',
  },
);

const emit = defineEmits<{
  'update:modelValue': [items: any[]];
  move: [event: JtKanbanMoveEvent];
}>();

defineSlots<{
  card?: (props: {
    item: any;
    column: JtKanbanColumn;
    index: number;
    dragging: boolean;
  }) => unknown;
  'column-header'?: (props: { column: JtKanbanColumn; items: any[]; count: number }) => unknown;
  'column-footer'?: (props: { column: JtKanbanColumn; items: any[] }) => unknown;
  empty?: (props: { column: JtKanbanColumn }) => unknown;
}>();

const THEME_COLORS = ['primary', 'secondary', 'success', 'danger', 'warning', 'info'];
const DRAG_THRESHOLD = 4;

const id = useId();
const boardEl = ref<HTMLElement>();
const columnEls = new Map<ColumnValue, HTMLElement>();
const cardEls = new Map<Key, HTMLElement>();

/** Items in their order while a card is moved with the keyboard; `null` otherwise. */
const preview = ref<any[] | null>(null);
const activeKey = ref<Key | null>(null);
const dragging = ref(false);
const target = ref<{ column: ColumnValue; index: number } | null>(null);
const blockedColumn = ref<ColumnValue | null>(null);
const offset = ref({ x: 0, y: 0 });
const announcement = ref('');

let pending: { key: Key; x: number; y: number; pointerId: number } | null = null;
let origin: { column: ColumnValue; index: number } | null = null;
/** The drop position in the target column, counted without the dragged card. */
let dropIndex = 0;
let suppressClick = false;
let refocusing = false;

const items = computed(() => preview.value ?? props.modelValue);

const board = computed(() =>
  props.columns.map((def) => ({
    def,
    value: def.value,
    items: items.value.filter((item) => item?.[props.itemColumn] === def.value),
  })),
);

const dragStyle = computed(() => ({
  transform: `translate(${offset.value.x}px, ${offset.value.y}px)`,
}));

function colorOf(color: string): string {
  return THEME_COLORS.includes(color) ? `var(--color-jt-${color})` : color;
}

function keyOf(item: any): Key {
  if (typeof props.itemKey === 'function') return props.itemKey(item);
  return item?.[props.itemKey];
}

function titleOf(item: any): string {
  if (typeof props.itemTitle === 'function') return props.itemTitle(item);
  const title = item?.[props.itemTitle];
  return title === undefined || title === null ? '' : String(title);
}

function columnTitle(value: ColumnValue): string {
  return props.columns.find((c) => c.value === value)?.title ?? String(value);
}

function toElement(el: Element | ComponentPublicInstance | null): HTMLElement | null {
  return el instanceof HTMLElement ? el : null;
}

function setColumnEl(value: ColumnValue, el: Element | ComponentPublicInstance | null): void {
  const node = toElement(el);
  if (node) columnEls.set(value, node);
  else columnEls.delete(value);
}

function setCardEl(key: Key, el: Element | ComponentPublicInstance | null): void {
  const node = toElement(el);
  if (node) cardEls.set(key, node);
  else cardEls.delete(key);
}

function findItem(list: any[], key: Key): any {
  return list.find((item) => keyOf(item) === key);
}

/** Where an item is: its column value and its position among that column's items. */
function positionOf(list: any[], key: Key): { column: ColumnValue; index: number } | null {
  const item = findItem(list, key);
  if (!item) return null;
  const column = item[props.itemColumn];
  const index = list.filter((i) => i?.[props.itemColumn] === column).indexOf(item);
  return { column, index };
}

function allowed(item: any, from: ColumnValue, to: ColumnValue): boolean {
  return from === to || !props.canMove || props.canMove(item, from, to);
}

/**
 * Returns `list` with the item moved to `index` in column `to` (index counted without the item
 * itself). The flat array keeps every other item where it was.
 */
function placed(list: any[], key: Key, to: ColumnValue, index: number): any[] {
  const item = findItem(list, key);
  const moved = { ...item, [props.itemColumn]: to };
  const rest = list.filter((i) => keyOf(i) !== key);
  const inColumn = rest.filter((i) => i?.[props.itemColumn] === to);
  let at: number;
  if (index < inColumn.length) at = rest.indexOf(inColumn[index]);
  else if (inColumn.length) at = rest.indexOf(inColumn[inColumn.length - 1]) + 1;
  else {
    // An empty column: put the item after the items of the columns to its left.
    const order = props.columns.map((c) => c.value);
    const before = new Set(order.slice(0, order.indexOf(to)));
    let last = -1;
    rest.forEach((i, n) => {
      if (before.has(i?.[props.itemColumn])) last = n;
    });
    at = last + 1;
  }
  rest.splice(at, 0, moved);
  return rest;
}

function commit(list: any[], key: Key): void {
  const now = positionOf(list, key);
  const start = origin;
  if (!now || !start) return;
  const item = findItem(list, key);
  announcement.value = `${titleOf(item)} dropped in ${columnTitle(now.column)}, position ${now.index + 1}`;
  if (now.column === start.column && now.index === start.index) return;
  emit('update:modelValue', list);
  emit('move', { item, from: start.column, to: now.column, index: now.index });
}

function reset(): void {
  preview.value = null;
  activeKey.value = null;
  dragging.value = false;
  target.value = null;
  blockedColumn.value = null;
  offset.value = { x: 0, y: 0 };
  pending = null;
}

function refocus(key: Key): void {
  refocusing = true;
  void nextTick(() => {
    const el = cardEls.get(key);
    if (el && document.activeElement !== el) el.focus();
    refocusing = false;
  });
}

/* Pointer ------------------------------------------------------------------------------------ */

function onPointerDown(event: PointerEvent, item: any): void {
  if (props.disabled || event.button !== 0 || activeKey.value !== null) return;
  const el = event.target as HTMLElement | null;
  if (el?.closest('button, a, input, select, textarea, [contenteditable]')) return;
  pending = { key: keyOf(item), x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  boardEl.value?.setPointerCapture?.(event.pointerId);
}

/** The column under the pointer: the one whose left and right edges it is between, else the nearest. */
function columnAt(x: number): ColumnValue | null {
  let best: ColumnValue | null = null;
  let bestDistance = Infinity;
  for (const column of props.columns) {
    const rect = columnEls.get(column.value)?.getBoundingClientRect();
    if (!rect) continue;
    const distance = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
    if (distance < bestDistance) {
      best = column.value;
      bestDistance = distance;
    }
  }
  return best;
}

function onPointerMove(event: PointerEvent): void {
  if (!pending || event.pointerId !== pending.pointerId) return;
  const dx = event.clientX - pending.x;
  const dy = event.clientY - pending.y;
  if (!dragging.value) {
    if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    origin = positionOf(props.modelValue, pending.key);
    if (!origin) return;
    activeKey.value = pending.key;
    dragging.value = true;
  }
  event.preventDefault();
  offset.value = { x: dx, y: dy };
  const key = activeKey.value!;
  const item = findItem(props.modelValue, key);
  const column = columnAt(event.clientX);
  if (column === null || !allowed(item, origin!.column, column)) {
    target.value = null;
    blockedColumn.value = column;
    return;
  }
  blockedColumn.value = null;
  // Position: the number of the column's other cards whose middle is above the pointer.
  let index = 0;
  for (const other of board.value.find((c) => c.value === column)!.items) {
    const otherKey = keyOf(other);
    if (otherKey === key) continue;
    const rect = cardEls.get(otherKey)?.getBoundingClientRect();
    if (rect && event.clientY > rect.top + rect.height / 2) index += 1;
  }
  // The marker is drawn among all the column's cards, the dragged one included where it still sits.
  const markerIndex = column === origin!.column && index >= origin!.index ? index + 1 : index;
  target.value = { column, index: markerIndex };
  dropIndex = index;
}

function onPointerUp(event: PointerEvent): void {
  if (!pending || event.pointerId !== pending.pointerId) return;
  boardEl.value?.releasePointerCapture?.(event.pointerId);
  if (!dragging.value) {
    pending = null;
    return;
  }
  suppressClick = true;
  const key = activeKey.value!;
  const to = target.value;
  reset();
  if (!to) return;
  commit(placed(props.modelValue, key, to.column, dropIndex), key);
}

function cancel(): void {
  const key = activeKey.value;
  const wasKeyboard = preview.value !== null;
  reset();
  if (key === null || !origin) return;
  announcement.value = `Move cancelled. Card is back in ${columnTitle(origin.column)}, position ${origin.index + 1}`;
  if (wasKeyboard) refocus(key);
}

/** A drag ends with a click on the card under the pointer; don't let it open the card. */
function onCardClick(event: MouseEvent): void {
  if (!suppressClick) return;
  suppressClick = false;
  event.stopPropagation();
  event.preventDefault();
}

/* Keyboard ------------------------------------------------------------------------------------ */

function onKeydown(event: KeyboardEvent, item: any): void {
  if (props.disabled || event.target !== event.currentTarget || dragging.value) return;
  const key = keyOf(item);
  const active = activeKey.value === key;

  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (active) {
      const list = preview.value!;
      reset();
      commit(list, key);
      return;
    }
    origin = positionOf(props.modelValue, key);
    preview.value = props.modelValue.slice();
    activeKey.value = key;
    announcement.value = `${titleOf(item)} picked up in ${columnTitle(origin!.column)}. Arrow keys move it, Space drops it, Escape cancels.`;
    return;
  }
  if (!active || !preview.value) return;

  const here = positionOf(preview.value, key)!;
  const order = props.columns.map((c) => c.value);
  let next: { column: ColumnValue; index: number } | null = null;

  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    const count = board.value.find((c) => c.value === here.column)!.items.length;
    const index = here.index + (event.key === 'ArrowUp' ? -1 : 1);
    if (index >= 0 && index < count) next = { column: here.column, index };
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    // Skip columns that don't accept the card.
    for (let c = order.indexOf(here.column) + step; c >= 0 && c < order.length; c += step) {
      if (!allowed(item, origin!.column, order[c])) continue;
      const count = board.value.find((col) => col.value === order[c])!.items.length;
      next = { column: order[c], index: Math.min(here.index, count) };
      break;
    }
  } else if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    cancel();
    return;
  } else return;

  event.preventDefault();
  if (!next) return;
  preview.value = placed(preview.value, key, next.column, next.index);
  announcement.value = `${columnTitle(next.column)}, position ${next.index + 1}`;
  refocus(key);
}

/** Tabbing away from a picked-up card drops it where it is. */
function onBlur(): void {
  if (refocusing || dragging.value || preview.value === null || activeKey.value === null) return;
  const list = preview.value;
  const key = activeKey.value;
  reset();
  commit(list, key);
}
</script>
