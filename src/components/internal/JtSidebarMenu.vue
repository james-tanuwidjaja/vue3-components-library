<template>
  <ul class="jt-menu">
    <li
      v-for="(item, index) in accessibleItems"
      :key="item.key ?? item.label ?? index"
      class="jt-menu__item"
    >
      <div v-if="item.type === 'divider'" class="jt-menu__divider" role="separator"></div>

      <div v-else-if="item.type === 'title'" class="jt-menu__title">{{ item.label }}</div>

      <template v-else>
        <component
          :is="resolveTag(item)"
          v-bind="resolveProps(item)"
          class="jt-menu__link"
          :class="{
            'jt-menu__link--active': isActive(item),
            'jt-menu__link--disabled': item.disabled,
          }"
          @click="onClick(item)"
        >
          <span class="jt-menu__icon">
            <slot name="icon" :item="item">
              <i v-if="typeof item.icon === 'string'" :class="item.icon"></i>
              <component :is="item.icon" v-else-if="item.icon" />
            </slot>
          </span>
          <span class="jt-menu__label">
            <template v-for="(part, partIndex) in labelParts(item)" :key="partIndex">
              <mark v-if="part.match" class="jt-menu__mark">{{ part.text }}</mark>
              <template v-else>{{ part.text }}</template>
            </template>
            <span v-if="hint?.(item)" class="jt-menu__hint">{{ hint(item) }}</span>
          </span>
          <svg
            v-if="item.children?.length"
            class="jt-menu__arrow"
            :class="{ 'jt-menu__arrow--open': isOpen(item) }"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </component>

        <JtSidebarMenu
          v-if="item.children?.length && isOpen(item)"
          class="jt-menu__children"
          :items="item.children"
          :can-access="canAccess"
          :link-component="linkComponent"
          :current-path="currentPath"
          :highlight="highlight"
          :hint="hint"
          :expanded="expanded"
          @select="emit('select', $event)"
        >
          <template v-if="$slots.icon" #icon="iconProps">
            <slot name="icon" :item="iconProps.item" />
          </template>
        </JtSidebarMenu>
      </template>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue';

import type { JtCanAccess, JtMenuItem } from '@/types';
import { splitHighlight, type HighlightPart } from '@/utils/menu.util';
import { safeHref } from '@/utils/url.util';

defineOptions({ name: 'JtSidebarMenu' });

const props = defineProps<{
  items: JtMenuItem[];
  canAccess?: JtCanAccess;
  linkComponent?: string | Component;
  currentPath?: string;
  /** Text to mark inside labels (the search query). */
  highlight?: string;
  /** Secondary line under the label (e.g. the parent path of a search result). */
  hint?: (item: JtMenuItem) => string | undefined;
  /** Groups to open when they first appear. */
  expanded?: (item: JtMenuItem) => boolean;
}>();

const emit = defineEmits<{ select: [item: JtMenuItem] }>();

defineSlots<{ icon?: (props: { item: JtMenuItem }) => unknown }>();

const openKeys = ref<Set<string | number>>(new Set());

const itemKey = (item: JtMenuItem): string | number => item.key ?? item.label;

const accessibleItems = computed(() =>
  props.canAccess ? props.items.filter((item) => props.canAccess!(item)) : props.items,
);

const labelParts = (item: JtMenuItem): HighlightPart[] =>
  splitHighlight(item.label, props.highlight);

function isActive(item: JtMenuItem): boolean {
  if (item.active === true) return true;
  if (props.currentPath == null) return false;
  if (typeof item.to === 'string' && item.to === props.currentPath) return true;
  return item.href === props.currentPath;
}

function hasActiveDescendant(item: JtMenuItem): boolean {
  if (isActive(item)) return true;
  return (item.children ?? []).some(hasActiveDescendant);
}

const isOpen = (item: JtMenuItem): boolean => openKeys.value.has(itemKey(item));

function toggleOpen(item: JtMenuItem): void {
  const next = new Set(openKeys.value);
  const key = itemKey(item);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  openKeys.value = next;
}

function resolveTag(item: JtMenuItem): string | Component {
  if (item.children?.length) return 'button';
  if (item.to != null) return props.linkComponent ?? 'a';
  if (item.href != null) return 'a';
  return 'button';
}

function resolveProps(item: JtMenuItem): Record<string, unknown> {
  if (item.children?.length) return { type: 'button' };
  if (item.to != null) {
    if (props.linkComponent && props.linkComponent !== 'a') return { to: item.to };
    return { href: typeof item.to === 'string' ? safeHref(item.to) : undefined };
  }
  if (item.href != null) return { href: safeHref(item.href) };
  return { type: 'button' };
}

function onClick(item: JtMenuItem): void {
  if (item.disabled) return;
  if (item.children?.length) {
    toggleOpen(item);
    return;
  }
  emit('select', item);
}

// Open branches that contain the active item (or that `expanded` asks for). This also runs when
// the items arrive later, e.g. from the sidebar's `load`; groups the user opened stay open.
watch(
  () => props.items,
  (items) => {
    const next = new Set(openKeys.value);
    for (const item of items) {
      if (item.children?.length && (props.expanded?.(item) || hasActiveDescendant(item))) {
        next.add(itemKey(item));
      }
    }
    openKeys.value = next;
  },
  { immediate: true },
);
</script>
