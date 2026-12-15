<template>
  <span class="jt-action-menu" :class="{ 'jt-action-menu--open': open }">
    <JtPopover :open="open" :placement="placement" :match-width="false" @update:open="setOpen">
      <template #reference>
        <span
          ref="triggerRef"
          class="jt-action-menu__reference"
          @click="toggle"
          @keydown="onTriggerKeydown"
        >
          <slot name="trigger" :open="open" :attrs="triggerAttrs">
            <button
              type="button"
              class="jt-action-menu__trigger"
              :class="`jt-action-menu__trigger--${size}`"
              :aria-label="label"
              :disabled="isDisabled"
              v-bind="triggerAttrs"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="12" cy="5" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="12" cy="19" r="1.75" />
              </svg>
            </button>
          </slot>
        </span>
      </template>

      <ul
        :id="menuId"
        ref="menuRef"
        class="jt-action-menu__list"
        role="menu"
        :aria-label="label"
        @keydown="onMenuKeydown"
      >
        <template v-for="(action, index) in visibleItems" :key="action.value ?? index">
          <li v-if="action.divider" class="jt-action-menu__divider" role="separator"></li>
          <JtActionMenuItem
            v-else
            :value="action.value"
            :label="action.label"
            :icon="action.icon"
            :color="action.color"
            :disabled="action.disabled"
            :action="action"
          >
            <slot name="item" :action="action">{{ action.label }}</slot>
          </JtActionMenuItem>
        </template>
        <slot />
      </ul>
    </JtPopover>
  </span>
</template>

<script setup lang="ts">
import { computed, nextTick, provide, ref, useId, useSlots } from 'vue';

import JtPopover from '../internal/JtPopover.vue';
import JtActionMenuItem from '../JtActionMenuItem/JtActionMenuItem.vue';
import { useDefaults } from '@/composables';
import { JT_ACTION_MENU_KEY } from '@/constants';
import type { JtActionMenuAction, JtActionMenuPlacement } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The actions. `<JtActionMenuItem>` children are listed after them. */
    items?: JtActionMenuAction[];
    /** Accessible name of the trigger button and the menu. */
    label?: string;
    /** Where the menu opens, relative to the trigger. */
    placement?: JtActionMenuPlacement;
    /** Size of the built-in trigger button: `sm` for dense table rows. */
    size?: 'sm' | 'md';
    /** Disable the trigger. */
    disabled?: boolean;
  }>(),
  {
    items: () => [],
    label: 'More actions',
    placement: undefined,
    size: undefined,
    disabled: false,
  },
);

const emit = defineEmits<{
  /** An action was picked (from `items` or a `JtActionMenuItem`). */
  select: [action: JtActionMenuAction];
  'update:open': [open: boolean];
}>();

defineSlots<{
  /** Replaces the three-dot (U+22EE) button. Bind `attrs` to your button for its ARIA state. */
  trigger?: (props: { open: boolean; attrs: Record<string, string | boolean> }) => unknown;
  /** Content of each `items` action; defaults to its label. */
  item?: (props: { action: JtActionMenuAction }) => unknown;
  /** `<JtActionMenuItem>` children. */
  default?: () => unknown;
}>();

const pick = useDefaults('JtActionMenu');
const placement = computed(() =>
  pick<JtActionMenuPlacement>('placement', props.placement, 'bottom-end'),
);
const size = computed(() => pick<'sm' | 'md'>('size', props.size, 'md'));

const slots = useSlots();
const menuId = useId();
const open = ref(false);
const triggerRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);

// Hidden actions are dropped, then dividers at either end or next to another divider.
const visibleItems = computed(() => {
  const result: JtActionMenuAction[] = [];
  for (const action of props.items) {
    if (action.hidden) continue;
    if (action.divider && (result.length === 0 || result[result.length - 1]!.divider)) continue;
    result.push(action);
  }
  while (result.length && result[result.length - 1]!.divider) result.pop();
  return result;
});

const hasActions = computed(
  () => visibleItems.value.some((action) => !action.divider) || !!slots.default,
);
const isDisabled = computed(() => props.disabled || !hasActions.value);

const triggerAttrs = computed(() => ({
  'aria-haspopup': 'menu' as const,
  'aria-expanded': open.value,
  'aria-controls': menuId,
}));

function setOpen(value: boolean): void {
  if (open.value === value) return;
  open.value = value;
  emit('update:open', value);
}

function menuItems(): HTMLElement[] {
  return Array.from(
    menuRef.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
  );
}

async function openMenu(focus: 'first' | 'last' = 'first'): Promise<void> {
  if (isDisabled.value) return;
  setOpen(true);
  await nextTick();
  const list = menuItems();
  (focus === 'first' ? list[0] : list[list.length - 1])?.focus();
}

function close(returnFocus = true): void {
  setOpen(false);
  if (returnFocus) {
    const target =
      triggerRef.value?.querySelector<HTMLElement>('button, a, [tabindex]') ?? triggerRef.value;
    target?.focus();
  }
}

function toggle(): void {
  if (open.value) close(false);
  else void openMenu();
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    void openMenu(event.key === 'ArrowDown' ? 'first' : 'last');
  } else if (event.key === 'Escape' && open.value) {
    event.preventDefault();
    close();
  }
}

function onMenuKeydown(event: KeyboardEvent): void {
  const list = menuItems();
  const current = list.indexOf(document.activeElement as HTMLElement);
  const focusAt = (index: number) => list[(index + list.length) % list.length]?.focus();
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      focusAt(current + 1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusAt(current < 0 ? -1 : current - 1);
      break;
    case 'Home':
      event.preventDefault();
      focusAt(0);
      break;
    case 'End':
      event.preventDefault();
      focusAt(-1);
      break;
    case 'Escape':
      event.preventDefault();
      close();
      break;
    case 'Tab':
      close(false);
      break;
  }
}

function select(action: JtActionMenuAction): void {
  action.onSelect?.(action);
  emit('select', action);
  close();
}

provide(JT_ACTION_MENU_KEY, { select });

defineExpose({ open: () => openMenu(), close: () => close(false) });
</script>
