<template>
  <li v-if="divider" class="jt-action-menu__divider" role="separator"></li>
  <li v-else role="none">
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="jt-action-menu__item"
      :class="{ [`jt-action-menu__item--${color}`]: color }"
      :disabled="disabled"
      @click="onClick"
    >
      <span v-if="icon || $slots.icon" class="jt-action-menu__icon" aria-hidden="true">
        <slot name="icon">
          <i v-if="typeof icon === 'string'" :class="icon"></i>
          <component :is="icon" v-else-if="icon" />
        </slot>
      </span>
      <span class="jt-action-menu__label">
        <slot>{{ label }}</slot>
      </span>
    </button>
  </li>
</template>

<script setup lang="ts">
import { inject, type Component } from 'vue';

import { JT_ACTION_MENU_KEY } from '@/constants';
import type { JtActionMenuAction, JtActionMenuColor } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Identifies the action in `JtActionMenu`'s `select` event. */
    value?: string | number;
    /** Text of the action; the default slot replaces it. */
    label?: string;
    /** Icon: a CSS class string (icon fonts) or a Vue component. The `icon` slot replaces it. */
    icon?: string | Component;
    /** `'danger'` draws the action in red, for destructive actions. */
    color?: JtActionMenuColor;
    /** Shown but can't be picked. */
    disabled?: boolean;
    /** Render a separator line instead of an action. */
    divider?: boolean;
    /** @internal The `items` entry this item renders, passed back unchanged in `select`. */
    action?: JtActionMenuAction;
  }>(),
  {
    value: undefined,
    label: undefined,
    icon: undefined,
    color: undefined,
    disabled: false,
    divider: false,
    action: undefined,
  },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();

const menu = inject(JT_ACTION_MENU_KEY, null);

function onClick(event: MouseEvent): void {
  if (props.disabled) return;
  emit('click', event);
  menu?.select(
    props.action ?? {
      value: props.value,
      label: props.label,
      icon: props.icon,
      color: props.color,
    },
  );
}
</script>
