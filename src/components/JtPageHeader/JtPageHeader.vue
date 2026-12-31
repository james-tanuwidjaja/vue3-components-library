<template>
  <div class="jt-page-header">
    <nav
      v-if="$slots.breadcrumbs || breadcrumbs.length"
      class="jt-page-header__breadcrumbs"
      :aria-label="breadcrumbsLabel"
    >
      <slot name="breadcrumbs" :items="breadcrumbs">
        <ol class="jt-page-header__crumbs">
          <li v-for="(crumb, index) in breadcrumbs" :key="index" class="jt-page-header__crumb">
            <span
              v-if="index === breadcrumbs.length - 1 || (crumb.to == null && crumb.href == null)"
              class="jt-page-header__crumb-text"
              :aria-current="index === breadcrumbs.length - 1 ? 'page' : undefined"
            >
              {{ crumb.label }}
            </span>
            <component
              :is="linkTag(crumb.to)"
              v-else
              class="jt-page-header__crumb-link"
              v-bind="linkProps(crumb.to, crumb.href)"
            >
              {{ crumb.label }}
            </component>
          </li>
        </ol>
      </slot>
    </nav>

    <div class="jt-page-header__main">
      <div v-if="$slots.back || showBack" class="jt-page-header__back">
        <slot name="back">
          <component
            :is="backTo != null ? linkTag(backTo) : 'button'"
            class="jt-page-header__back-button"
            :aria-label="backLabel"
            :title="backLabel"
            v-bind="backTo != null ? linkProps(backTo) : { type: 'button' }"
            @click="onBack"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </component>
        </slot>
      </div>

      <div class="jt-page-header__heading">
        <h1 v-if="title || $slots.title" class="jt-page-header__title">
          <slot name="title">{{ title }}</slot>
        </h1>
        <div v-if="subtitle || $slots.subtitle" class="jt-page-header__subtitle">
          <slot name="subtitle">{{ subtitle }}</slot>
        </div>
      </div>

      <div v-if="$slots.actions" class="jt-page-header__actions">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, type Component } from 'vue';

import { safeHref } from '@/utils';
import type { JtBreadcrumb } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Page title, rendered as the page's `h1`. The `title` slot replaces it. */
    title?: string;
    /** A line below the title, e.g. a record's status or id. The `subtitle` slot replaces it. */
    subtitle?: string;
    /** Breadcrumb links above the title; the last one is the current page. */
    breadcrumbs?: JtBreadcrumb[];
    /**
     * Where the back arrow goes: a router target (through `linkComponent`) or a URL. The arrow
     * also shows without it when you listen to `back`.
     */
    backTo?: string | object;
    /** Accessible name and tooltip of the back arrow. */
    backLabel?: string;
    /** Accessible name of the breadcrumb navigation. */
    breadcrumbsLabel?: string;
    /** Component used for links that have `to` (e.g. RouterLink). Defaults to `'a'`. */
    linkComponent?: string | Component;
  }>(),
  {
    title: undefined,
    subtitle: undefined,
    breadcrumbs: () => [],
    backTo: undefined,
    backLabel: 'Back',
    breadcrumbsLabel: 'Breadcrumb',
    linkComponent: 'a',
  },
);

const emit = defineEmits<{ back: [event: MouseEvent] }>();

defineSlots<{
  breadcrumbs?: (props: { items: JtBreadcrumb[] }) => unknown;
  back?: () => unknown;
  title?: () => unknown;
  subtitle?: () => unknown;
  actions?: () => unknown;
}>();

// The arrow shows when it has somewhere to go (back-to) or someone handles it (@back).
const instance = getCurrentInstance();
const showBack = computed(() => props.backTo != null || Boolean(instance?.vnode.props?.onBack));

function linkTag(to: string | object | undefined): string | Component {
  return to != null ? props.linkComponent : 'a';
}

function linkProps(to: string | object | undefined, href?: string): Record<string, unknown> {
  if (to != null) {
    if (props.linkComponent !== 'a') return { to };
    return { href: typeof to === 'string' ? safeHref(to) : undefined };
  }
  return { href: safeHref(href) };
}

function onBack(event: MouseEvent): void {
  emit('back', event);
}
</script>
