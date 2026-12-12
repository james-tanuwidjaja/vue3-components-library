<template>
  <section
    class="jt-card"
    :class="[
      `jt-card--${variant}`,
      `jt-card--padding-${padding}`,
      { 'jt-card--collapsible': collapsible, 'jt-card--collapsed': collapsible && !isOpen },
    ]"
    :aria-labelledby="hasTitle() ? titleId : undefined"
  >
    <header v-if="hasHeader()" class="jt-card__header">
      <slot name="header">
        <button
          v-if="collapsible"
          type="button"
          class="jt-card__toggle"
          :aria-expanded="isOpen"
          :aria-controls="bodyId"
          @click="toggle"
        >
          <svg
            class="jt-card__chevron"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
          <span class="jt-card__heading">
            <span v-if="hasTitle()" :id="titleId" class="jt-card__title">
              <slot name="title">{{ title }}</slot>
            </span>
            <span v-if="subtitle || $slots.subtitle" class="jt-card__subtitle">
              <slot name="subtitle">{{ subtitle }}</slot>
            </span>
          </span>
        </button>
        <div v-else class="jt-card__heading">
          <div v-if="hasTitle()" :id="titleId" class="jt-card__title">
            <slot name="title">{{ title }}</slot>
          </div>
          <div v-if="subtitle || $slots.subtitle" class="jt-card__subtitle">
            <slot name="subtitle">{{ subtitle }}</slot>
          </div>
        </div>
      </slot>
      <div v-if="$slots.actions" class="jt-card__actions">
        <slot name="actions" :open="isOpen" />
      </div>
    </header>

    <!-- v-show, not v-if: fields in a collapsed card stay mounted, so a JtForm still validates them. -->
    <div v-show="isOpen" :id="bodyId" class="jt-card__body">
      <slot />
    </div>

    <footer v-if="$slots.footer" v-show="isOpen" class="jt-card__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';

import { useDefaults } from '@/composables';
import type { JtCardPadding, JtCardVariant } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Heading of the card or form section. The `title` slot replaces it. */
    title?: string;
    /** A line below the title. The `subtitle` slot replaces it. */
    subtitle?: string;
    /** `outlined` (border, default), `elevated` (shadow) or `flat` (neither). */
    variant?: JtCardVariant;
    /** Inner spacing: `md` (default), `sm`, or `none` for a table or list that reaches the edges. */
    padding?: JtCardPadding;
    /** The header becomes a button that folds the body away. Fields inside stay mounted. */
    collapsible?: boolean;
    /** Whether a collapsible card is open (`v-model:open`). */
    open?: boolean;
  }>(),
  {
    title: undefined,
    subtitle: undefined,
    variant: undefined,
    padding: undefined,
    collapsible: false,
    open: true,
  },
);

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const slots = defineSlots<{
  default?: () => unknown;
  header?: () => unknown;
  title?: () => unknown;
  subtitle?: () => unknown;
  actions?: (props: { open: boolean }) => unknown;
  footer?: () => unknown;
}>();

const pick = useDefaults('JtCard');
const variant = computed(() => pick<JtCardVariant>('variant', props.variant, 'outlined'));
const padding = computed(() => pick<JtCardPadding>('padding', props.padding, 'md'));

const id = useId();
const titleId = `${id}-title`;
const bodyId = `${id}-body`;

// Functions, not computeds: slots aren't reactive, and the template re-runs these on render.
function hasTitle(): boolean {
  return Boolean(props.title || slots.title);
}

function hasHeader(): boolean {
  return (
    hasTitle() ||
    Boolean(props.subtitle || slots.subtitle || slots.header || slots.actions) ||
    props.collapsible
  );
}

const localOpen = ref(props.open);
watch(
  () => props.open,
  (value) => {
    localOpen.value = value;
  },
);

// Only a collapsible card can be closed; a plain card always shows its body.
const isOpen = computed(() => !props.collapsible || localOpen.value);

function toggle(): void {
  localOpen.value = !localOpen.value;
  emit('update:open', localOpen.value);
}
</script>
