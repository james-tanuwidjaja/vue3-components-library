<template>
  <div class="jt-tree">
    <ul
      v-if="rows.length"
      ref="listEl"
      class="jt-tree__list"
      role="tree"
      :aria-label="label"
      :aria-multiselectable="selectionMode === 'multiple' || undefined"
      @keydown="onKeydown"
    >
      <li
        v-for="row in rows"
        :key="row.node.key"
        class="jt-tree__node"
        :class="{
          'jt-tree__node--selected': isSelected(row.node),
          'jt-tree__node--disabled': row.node.disabled,
        }"
        :style="{ '--_level': row.node.level - 1 }"
        role="treeitem"
        :data-index="row.index"
        :tabindex="row.node.key === tabStop ? 0 : -1"
        :aria-level="row.node.level"
        :aria-posinset="row.position"
        :aria-setsize="row.siblings"
        :aria-expanded="row.node.children.length ? row.open : undefined"
        :aria-selected="selectionMode === 'single' ? isSelected(row.node) : undefined"
        :aria-checked="selectionMode === 'multiple' ? ariaChecked(row.node) : undefined"
        :aria-disabled="row.node.disabled || undefined"
        :aria-label="row.node.label"
        @click="onClick(row)"
        @focus="focusedKey = row.node.key"
      >
        <span
          class="jt-tree__toggle"
          :class="{ 'jt-tree__toggle--open': row.open }"
          aria-hidden="true"
          @click.stop="toggleOpen(row)"
        >
          <svg
            v-if="row.node.children.length"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </span>
        <span
          v-if="selectionMode === 'multiple'"
          class="jt-choice__box jt-tree__box"
          :class="{ 'jt-tree__box--checked': stateOf(row.node) !== 'none' }"
          aria-hidden="true"
        >
          <svg
            v-if="stateOf(row.node) !== 'none'"
            class="jt-choice__check"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <path :d="stateOf(row.node) === 'all' ? 'M5 13l4 4L19 7' : 'M6 12h12'" />
          </svg>
        </span>
        <span class="jt-tree__content">
          <slot
            name="item"
            :item="row.node.item"
            :label="row.node.label"
            :level="row.node.level"
            :expanded="row.open"
            :selected="isSelected(row.node)"
            :has-children="row.node.children.length > 0"
          >
            {{ row.node.label }}
          </slot>
        </span>
        <span v-if="$slots.append" class="jt-tree__append" @click.stop @keydown.stop>
          <slot name="append" :item="row.node.item" :level="row.node.level" />
        </span>
      </li>
    </ul>
    <div v-else class="jt-tree__empty">
      <slot name="empty" :search="search">{{ emptyText }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';

import type { JtTreeKey, JtTreeSelectionMode } from '@/types';

/** An item with its place in the tree worked out. */
interface TreeNode {
  key: JtTreeKey;
  item: any;
  label: string;
  /** Depth, from 1. */
  level: number;
  disabled: boolean;
  parent: TreeNode | null;
  children: TreeNode[];
}

/** A node that is on screen: its ancestors are open and it passes the search. */
interface TreeRow {
  node: TreeNode;
  index: number;
  open: boolean;
  position: number;
  siblings: number;
}

const props = withDefaults(
  defineProps<{
    /**
     * The selection (`v-model`): with `selection-mode="single"` the selected node's key or
     * `null`; with `"multiple"` an array with the keys of the checked leaves (nodes without
     * children). A parent's checkbox follows from its leaves.
     */
    modelValue?: JtTreeKey | JtTreeKey[] | null;
    /** The top-level nodes; each may hold its own in `item-children`. */
    items?: any[];
    /** Property (or function) that gives each node a key, unique in the whole tree. Defaults to `'id'`. */
    itemKey?: string | ((item: any) => JtTreeKey);
    /** Property (or function) with the node's text. Defaults to `'label'`. */
    itemLabel?: string | ((item: any) => string);
    /** Property that holds a node's children. Defaults to `'children'`. */
    itemChildren?: string;
    /** Property (or function) that marks a node that can't be selected. Defaults to `'disabled'`. */
    itemDisabled?: string | ((item: any) => boolean);
    /** `none` (default), `single` or `multiple` (checkboxes). */
    selectionMode?: JtTreeSelectionMode;
    /** Keys of the open nodes (`v-model:expanded`). Leave out to let the tree keep them itself. */
    expanded?: JtTreeKey[];
    /** Start with every node open, when `expanded` isn't set. */
    defaultExpandAll?: boolean;
    /** Show only the nodes whose text contains this, with the parents that lead to them. */
    search?: string;
    /** Text when there is nothing to show. The `empty` slot replaces it. */
    emptyText?: string;
    /** Accessible name of the tree. */
    label?: string;
  }>(),
  {
    modelValue: undefined,
    items: () => [],
    itemKey: 'id',
    itemLabel: 'label',
    itemChildren: 'children',
    itemDisabled: 'disabled',
    selectionMode: 'none',
    expanded: undefined,
    defaultExpandAll: false,
    search: '',
    emptyText: 'Nothing to show',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: JtTreeKey | JtTreeKey[] | null];
  'update:expanded': [keys: JtTreeKey[]];
  /** A node was clicked or activated with Enter or Space. */
  'node-click': [item: any];
}>();

defineSlots<{
  item?: (props: {
    item: any;
    label: string;
    level: number;
    expanded: boolean;
    selected: boolean;
    hasChildren: boolean;
  }) => unknown;
  /** The end of each row, e.g. a count or an action menu. Clicks in it don't select the node. */
  append?: (props: { item: any; level: number }) => unknown;
  empty?: (props: { search: string }) => unknown;
}>();

function read<T>(item: any, by: string | ((item: any) => T)): T {
  return typeof by === 'function' ? by(item) : item?.[by];
}

function toNodes(items: any[], parent: TreeNode | null): TreeNode[] {
  return items.map((item) => {
    const node: TreeNode = {
      key: read<JtTreeKey>(item, props.itemKey),
      item,
      label: String(read<unknown>(item, props.itemLabel) ?? ''),
      level: parent ? parent.level + 1 : 1,
      disabled: !!parent?.disabled || !!read(item, props.itemDisabled),
      parent,
      children: [],
    };
    const children = item?.[props.itemChildren];
    if (Array.isArray(children)) node.children = toNodes(children, node);
    return node;
  });
}

const roots = computed(() => toNodes(props.items, null));

/** Every node, parents before their children. */
const allNodes = computed(() => {
  const list: TreeNode[] = [];
  const walk = (nodes: TreeNode[]) =>
    nodes.forEach((node) => {
      list.push(node);
      walk(node.children);
    });
  walk(roots.value);
  return list;
});

/* Open nodes ---------------------------------------------------------------------------------- */

const branchKeys = (): JtTreeKey[] =>
  allNodes.value.filter((node) => node.children.length).map((node) => node.key);

const ownExpanded = ref<JtTreeKey[]>(props.defaultExpandAll ? branchKeys() : []);
const openKeys = computed(() => new Set(props.expanded ?? ownExpanded.value));

function setExpanded(keys: JtTreeKey[]): void {
  ownExpanded.value = keys;
  emit('update:expanded', keys);
}

// Items that arrive later (from an API) open too, until someone opens or closes a node.
let touched = false;
watch(roots, (_now, before) => {
  if (props.defaultExpandAll && !touched && before.length === 0) ownExpanded.value = branchKeys();
});

/* Search -------------------------------------------------------------------------------------- */

/** Nodes that pass the search: matches, their ancestors and everything under them. */
const matches = computed<Set<TreeNode> | null>(() => {
  const text = props.search.trim().toLowerCase();
  if (!text) return null;
  const found = new Set<TreeNode>();
  const addAll = (node: TreeNode) => {
    found.add(node);
    node.children.forEach(addAll);
  };
  for (const node of allNodes.value) {
    if (!node.label.toLowerCase().includes(text)) continue;
    addAll(node);
    for (let up = node.parent; up; up = up.parent) found.add(up);
  }
  return found;
});

/** While searching, nodes on the way to a match are open whatever `expanded` says. */
const searchClosed = ref(new Set<JtTreeKey>());
watch(
  () => props.search,
  () => (searchClosed.value = new Set()),
);

const visible = (node: TreeNode): boolean => !matches.value || matches.value.has(node);

const isOpen = (node: TreeNode): boolean =>
  node.children.length > 0 &&
  (matches.value ? !searchClosed.value.has(node.key) : openKeys.value.has(node.key));

const rows = computed(() => {
  const list: TreeRow[] = [];
  const walk = (nodes: TreeNode[]) => {
    const shown = nodes.filter(visible);
    shown.forEach((node, i) => {
      const open = isOpen(node);
      list.push({ node, index: list.length, open, position: i + 1, siblings: shown.length });
      if (open) walk(node.children);
    });
  };
  walk(roots.value);
  return list;
});

function toggleOpen(row: TreeRow): void {
  if (!row.node.children.length) return;
  const { key } = row.node;
  if (matches.value) {
    const closed = new Set(searchClosed.value);
    if (row.open) closed.add(key);
    else closed.delete(key);
    searchClosed.value = closed;
    return;
  }
  touched = true;
  const keys = [...openKeys.value];
  setExpanded(row.open ? keys.filter((k) => k !== key) : [...keys, key]);
}

/* Selection ----------------------------------------------------------------------------------- */

const checkedKeys = computed(
  () => new Set<JtTreeKey>(Array.isArray(props.modelValue) ? props.modelValue : []),
);

function leavesOf(node: TreeNode): TreeNode[] {
  return node.children.length ? node.children.flatMap(leavesOf) : [node];
}

type CheckState = 'all' | 'some' | 'none';

/** Checkbox state of every node, worked out from the leaves up. */
const states = computed(() => {
  const map = new Map<TreeNode, CheckState>();
  if (props.selectionMode !== 'multiple') return map;
  const visit = (node: TreeNode): CheckState => {
    let state: CheckState;
    if (node.children.length) {
      const below = node.children.map(visit);
      if (below.every((s) => s === 'all')) state = 'all';
      else state = below.every((s) => s === 'none') ? 'none' : 'some';
    } else state = checkedKeys.value.has(node.key) ? 'all' : 'none';
    map.set(node, state);
    return state;
  };
  roots.value.forEach(visit);
  return map;
});

const stateOf = (node: TreeNode): CheckState => states.value.get(node) ?? 'none';

function ariaChecked(node: TreeNode): 'true' | 'false' | 'mixed' {
  const state = stateOf(node);
  if (state === 'some') return 'mixed';
  return state === 'all' ? 'true' : 'false';
}

function isSelected(node: TreeNode): boolean {
  if (props.selectionMode === 'multiple') return stateOf(node) === 'all';
  return props.selectionMode === 'single' && props.modelValue === node.key;
}

/**
 * Check or uncheck a node's leaves: only those the search shows, and never disabled ones. The
 * model lists the checked leaves in tree order, then any keys that aren't in the tree.
 */
function toggleChecked(node: TreeNode): void {
  const leaves = leavesOf(node).filter((leaf) => !leaf.disabled && visible(leaf));
  if (!leaves.length) return;
  const next = new Set(checkedKeys.value);
  const check = !leaves.every((leaf) => next.has(leaf.key));
  leaves.forEach((leaf) => (check ? next.add(leaf.key) : next.delete(leaf.key)));
  const inTree = allNodes.value.filter((n) => !n.children.length && next.has(n.key));
  const known = new Set(allNodes.value.map((n) => n.key));
  const others = [...next].filter((key) => !known.has(key));
  emit('update:modelValue', [...inTree.map((n) => n.key), ...others]);
}

function activate(row: TreeRow): void {
  const { node } = row;
  if (props.selectionMode === 'none') toggleOpen(row);
  else if (node.disabled) return;
  else if (props.selectionMode === 'multiple') toggleChecked(node);
  else if (props.modelValue !== node.key) emit('update:modelValue', node.key);
  emit('node-click', node.item);
}

function onClick(row: TreeRow): void {
  focusedKey.value = row.node.key;
  activate(row);
}

/* Keyboard ------------------------------------------------------------------------------------ */

const listEl = ref<HTMLElement | null>(null);
const focusedKey = ref<JtTreeKey | null>(null);

/** The one node in the tab order: the last focused, else the selected, else the first. */
const tabStop = computed(() => {
  const shown = (key: unknown) => rows.value.some((row) => row.node.key === key);
  if (shown(focusedKey.value)) return focusedKey.value;
  if (props.selectionMode === 'single' && shown(props.modelValue)) return props.modelValue;
  return rows.value[0]?.node.key;
});

function focusRow(row: TreeRow | undefined): void {
  if (!row) return;
  focusedKey.value = row.node.key;
  void nextTick(() =>
    listEl.value?.querySelector<HTMLElement>(`[data-index="${row.index}"]`)?.focus(),
  );
}

function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement;
  if (target.getAttribute('role') !== 'treeitem') return;
  const list = rows.value;
  const row = list[Number(target.dataset.index)];
  if (!row) return;

  switch (event.key) {
    case 'ArrowDown':
      focusRow(list[row.index + 1]);
      break;
    case 'ArrowUp':
      focusRow(list[row.index - 1]);
      break;
    case 'Home':
      focusRow(list[0]);
      break;
    case 'End':
      focusRow(list[list.length - 1]);
      break;
    case 'ArrowRight':
      if (row.open) focusRow(list[row.index + 1]);
      else toggleOpen(row);
      break;
    case 'ArrowLeft':
      if (row.open) toggleOpen(row);
      else focusRow(list.find((r) => r.node === row.node.parent));
      break;
    case 'Enter':
    case ' ':
      activate(row);
      break;
    default: {
      // A letter moves to the next node that starts with it.
      if (event.key.length !== 1) return;
      const letter = event.key.toLowerCase();
      const order = [...list.slice(row.index + 1), ...list.slice(0, row.index)];
      const next = order.find((r) => r.node.label.toLowerCase().startsWith(letter));
      if (!next) return;
      focusRow(next);
    }
  }
  event.preventDefault();
}

function expandAll(): void {
  touched = true;
  setExpanded(branchKeys());
}

function collapseAll(): void {
  touched = true;
  setExpanded([]);
}

defineExpose({
  /** Open every node. */
  expandAll,
  /** Close every node. */
  collapseAll,
});
</script>
