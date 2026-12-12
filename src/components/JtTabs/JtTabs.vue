<template>
  <div
    class="jt-tabs"
    :class="[`jt-tabs--${placement}`, { 'jt-tabs--linear': linear, 'jt-tabs--sticky': sticky }]"
  >
    <div class="jt-tabs__inner">
      <div
        class="jt-tabs__list"
        role="tablist"
        :aria-label="label"
        :aria-orientation="placement === 'top' ? 'horizontal' : 'vertical'"
        @keydown="onKeydown"
      >
        <button
          v-for="(panel, index) in panels"
          :id="`${panel.id}-tab`"
          :key="panel.id"
          type="button"
          role="tab"
          class="jt-tabs__tab"
          :class="{
            'jt-tabs__tab--active': index === activeIndex,
            'jt-tabs__tab--completed': linear && isCompleted(panel),
            'jt-tabs__tab--error': panel.errorCount > 0,
            'jt-tabs__tab--locked': !panel.disabled && !canSelect(index),
          }"
          :aria-selected="index === activeIndex"
          :aria-controls="panel.id"
          :aria-disabled="(!panel.disabled && !canSelect(index)) || undefined"
          :disabled="panel.disabled"
          :tabindex="index === activeIndex ? 0 : -1"
          @click="onTabClick(index)"
        >
          <span v-if="linear" class="jt-tabs__step" aria-hidden="true">
            <template v-if="panel.errorCount > 0">!</template>
            <svg
              v-else-if="isCompleted(panel)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span v-else-if="panel.icon" class="jt-tabs__icon" aria-hidden="true">
            <i v-if="typeof panel.icon === 'string'" :class="panel.icon"></i>
            <component :is="panel.icon" v-else />
          </span>

          <span class="jt-tabs__label">
            <slot
              name="tab"
              :panel="panel"
              :index="index"
              :active="index === activeIndex"
              :completed="isCompleted(panel)"
              :error-count="panel.errorCount"
            >
              {{ panel.title }}
            </slot>
          </span>

          <span v-if="panel.errorCount > 0" class="jt-tabs__badge">
            <span aria-hidden="true">{{ panel.errorCount }}</span>
            <span class="jt-tabs__sr-text">
              {{ panel.errorCount === 1 ? '1 error' : `${panel.errorCount} errors` }}
            </span>
          </span>
        </button>
      </div>

      <div class="jt-tabs__content">
        <slot />
        <JtActionBar
          v-if="$slots.actions && stickyActions"
          class="jt-tabs__actions jt-tabs__actions--sticky"
        >
          <slot name="actions" v-bind="actionsProps" />
        </JtActionBar>
        <div v-else-if="$slots.actions" class="jt-tabs__actions">
          <slot name="actions" v-bind="actionsProps" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, reactive, ref, shallowRef, watch } from 'vue';

import JtActionBar from '../JtActionBar/JtActionBar.vue';
import { JT_TABS_KEY } from '@/constants';
import type {
  JtTabPanelHandle,
  JtTabValue,
  JtTabsActionsSlotProps,
  JtTabsBeforeNext,
  JtTabsContext,
  JtTabsPlacement,
} from '@/types';

const props = withDefaults(
  defineProps<{
    /** Value of the selected panel (v-model). Defaults to the first enabled panel. */
    modelValue?: JtTabValue;
    /** Where the tab list sits: above the content, or beside it on the left or right. */
    placement?: JtTabsPlacement;
    /**
     * Step mode: tabs are numbered, moving forward validates the current step's fields, and a
     * later step can be opened only once every step before it is completed.
     */
    linear?: boolean;
    /** Runs before moving forward from a step in linear mode; return `false` to stay. */
    beforeNext?: JtTabsBeforeNext;
    /** Accessible name for the tab list. */
    label?: string;
    /**
     * Keep the tab list in view while the page scrolls; only the content moves. The offset from
     * the top of the scroll area is the `--jt-tabs-sticky-top` CSS variable.
     */
    sticky?: boolean;
    /** Keep the `actions` slot (Back / Next) stuck to the bottom of the screen while the content scrolls. */
    stickyActions?: boolean;
  }>(),
  { placement: 'top', linear: false, sticky: false, stickyActions: false },
);

const emit = defineEmits<{ 'update:modelValue': [value: JtTabValue] }>();

defineSlots<{
  default?: () => unknown;
  tab?: (props: {
    panel: JtTabPanelHandle;
    index: number;
    active: boolean;
    completed: boolean;
    errorCount: number;
  }) => unknown;
  actions?: (props: JtTabsActionsSlotProps) => unknown;
}>();

const registered = shallowRef<JtTabPanelHandle[]>([]);

// Panels register in setup order; once mounted they are sorted by document position so
// panels added later (v-if, v-for) still appear where they are in the template.
const panels = computed<JtTabPanelHandle[]>(() =>
  [...registered.value].sort((a, b) => {
    const elA = a.el;
    const elB = b.el;
    if (!elA || !elB) return 0;
    return elA.compareDocumentPosition(elB) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  }),
);

const localValue = ref<JtTabValue | undefined>(props.modelValue);
watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) localValue.value = value;
  },
);

const activeIndex = computed(() => {
  const index = panels.value.findIndex((panel) => panel.value === localValue.value);
  if (index !== -1 && !panels.value[index].disabled) return index;
  return panels.value.findIndex((panel) => !panel.disabled);
});

const active = computed<JtTabValue | undefined>(() => panels.value[activeIndex.value]?.value);

const completed = reactive(new Set<JtTabValue>());
const busy = ref(false);

const context: JtTabsContext = {
  register(panel) {
    registered.value = [...registered.value, panel];
  },
  unregister(id) {
    registered.value = registered.value.filter((panel) => panel.id !== id);
  },
  isActive(value) {
    return active.value === value;
  },
};

provide(JT_TABS_KEY, context);

function isCompleted(panel: JtTabPanelHandle): boolean {
  return completed.has(panel.value);
}

function setActive(value: JtTabValue): void {
  localValue.value = value;
  emit('update:modelValue', value);
}

/**
 * Whether a tab can be opened by clicking it. In linear mode a later step opens only when every
 * enabled step before it is completed; earlier steps are always open.
 */
function canSelect(index: number): boolean {
  const panel = panels.value[index];
  if (!panel || panel.disabled) return false;
  if (!props.linear || index <= activeIndex.value) return true;
  return panels.value.slice(0, index).every((before) => before.disabled || isCompleted(before));
}

/** Validate the current step and run the `before-next` guard; marks the step completed. */
async function completeCurrent(to: JtTabValue): Promise<boolean> {
  const current = panels.value[activeIndex.value];
  if (!current) return false;
  if (!current.validate()) {
    completed.delete(current.value);
    return false;
  }
  if (props.beforeNext) {
    busy.value = true;
    try {
      const result = await props.beforeNext({ from: current.value, to });
      if (result === false) return false;
    } finally {
      busy.value = false;
    }
  }
  completed.add(current.value);
  return true;
}

async function moveTo(index: number): Promise<boolean> {
  const target = panels.value[index];
  if (!target || target.disabled || busy.value) return false;
  if (index === activeIndex.value) return true;
  if (props.linear && index > activeIndex.value && !(await completeCurrent(target.value))) {
    return false;
  }
  setActive(target.value);
  return true;
}

function findEnabled(from: number, step: 1 | -1): number {
  for (let i = from + step; i >= 0 && i < panels.value.length; i += step) {
    if (!panels.value[i].disabled) return i;
  }
  return -1;
}

function onTabClick(index: number): void {
  if (canSelect(index)) void moveTo(index);
}

/** Move to the next enabled tab; in linear mode the current step must pass validation first. */
function next(): Promise<boolean> {
  const index = findEnabled(activeIndex.value, 1);
  return index === -1 ? Promise.resolve(false) : moveTo(index);
}

/** Move to the previous enabled tab. */
function prev(): void {
  const index = findEnabled(activeIndex.value, -1);
  if (index !== -1 && !busy.value) setActive(panels.value[index].value);
}

/** Move to a tab by value, following the same rules as clicking its tab. */
function goTo(value: JtTabValue): Promise<boolean> {
  const index = panels.value.findIndex((panel) => panel.value === value);
  return canSelect(index) ? moveTo(index) : Promise.resolve(false);
}

/** Validate the fields in every panel. Returns `true` only if all pass. */
function validate(): boolean {
  let valid = true;
  for (const panel of panels.value) {
    if (!panel.validate()) valid = false;
  }
  return valid;
}

/** Clear completed steps and go back to the first enabled tab. */
function restart(): void {
  completed.clear();
  const first = findEnabled(-1, 1);
  if (first !== -1) setActive(panels.value[first].value);
}

// Arrow keys move focus between tabs (Home/End jump to the ends); Enter or Space opens one.
function onKeydown(event: KeyboardEvent): void {
  const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const list = event.currentTarget as HTMLElement;
  const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'));
  if (tabs.length === 0) return;
  event.preventDefault();
  const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
  let target: number;
  if (event.key === 'Home') target = 0;
  else if (event.key === 'End') target = tabs.length - 1;
  else {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    target = (Math.max(current, 0) + step + tabs.length) % tabs.length;
  }
  tabs[target].focus();
}

const actionsProps = computed<JtTabsActionsSlotProps>(() => ({
  next,
  prev,
  goTo,
  active: active.value,
  index: activeIndex.value,
  isFirst: findEnabled(activeIndex.value, -1) === -1,
  isLast: findEnabled(activeIndex.value, 1) === -1,
  busy: busy.value,
}));

defineExpose({
  next,
  prev,
  goTo,
  validate,
  restart,
  get active() {
    return active.value;
  },
  get busy() {
    return busy.value;
  },
});
</script>
