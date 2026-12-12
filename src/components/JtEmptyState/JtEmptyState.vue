<template>
  <div class="jt-empty-state" :class="`jt-empty-state--${size}`">
    <div v-if="icon || $slots.icon" class="jt-empty-state__icon">
      <slot name="icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path v-for="d in iconPaths" :key="d" :d="d" />
        </svg>
      </slot>
    </div>

    <div v-if="title || $slots.title" class="jt-empty-state__title">
      <slot name="title">{{ title }}</slot>
    </div>
    <div v-if="description || $slots.default" class="jt-empty-state__description">
      <slot>{{ description }}</slot>
    </div>
    <div v-if="$slots.actions" class="jt-empty-state__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useDefaults } from '@/composables';
import { EMPTY_STATE_ICON_PATHS } from '@/constants';
import type { JtEmptyStateSize, JtEmptyStateType } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Picks the built-in icon: `empty` (tray), `search` (magnifier) or `error` (warning sign). */
    type?: JtEmptyStateType;
    /** Heading, e.g. "No customers yet". The `title` slot replaces it. */
    title?: string;
    /** A line of help below the title. The default slot replaces it. */
    description?: string;
    /** Show the built-in icon. The `icon` slot replaces it. */
    icon?: boolean;
    /** `md` for a page or card, `sm` for a table body or a small panel. */
    size?: JtEmptyStateSize;
  }>(),
  {
    type: 'empty',
    title: undefined,
    description: undefined,
    icon: true,
    size: undefined,
  },
);

const pick = useDefaults('JtEmptyState');
const size = computed(() => pick<JtEmptyStateSize>('size', props.size, 'md'));

const iconPaths = computed(() => EMPTY_STATE_ICON_PATHS[props.type]);
</script>
