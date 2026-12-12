<template>
  <div class="jt-alert" :class="classes" :role="urgent ? 'alert' : 'status'">
    <slot name="icon">
      <JtStatusIcon v-if="icon" :color="color" class="jt-alert__icon" />
    </slot>

    <div class="jt-alert__content">
      <div v-if="title || $slots.title" class="jt-alert__title">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="$slots.default" class="jt-alert__message">
        <slot />
      </div>
      <div v-if="$slots.actions" class="jt-alert__actions">
        <slot name="actions" />
      </div>
    </div>

    <button
      v-if="closable"
      type="button"
      class="jt-alert__close"
      :aria-label="closeLabel"
      @click="emit('close')"
    >
      &times;
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import JtStatusIcon from '../internal/JtStatusIcon.vue';
import { useDefaults } from '@/composables';
import type { JtAlertColor, JtAlertVariant } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Semantic color: `info`, `success`, `warning` or `danger`. */
    color?: JtAlertColor;
    /** Visual style: `tonal` (soft tinted fill), `outlined` or `filled`. */
    variant?: JtAlertVariant;
    /** Bold line above the message. The `title` slot replaces it. */
    title?: string;
    /** Show the icon for the color. The `icon` slot replaces it. */
    icon?: boolean;
    /** Show a close (×) button that emits `close`; hide the alert with your own `v-if`. */
    closable?: boolean;
    /** Accessible label of the close button. */
    closeLabel?: string;
  }>(),
  {
    color: undefined,
    variant: undefined,
    title: undefined,
    icon: true,
    closable: false,
    closeLabel: 'Close',
  },
);

const emit = defineEmits<{ close: [] }>();

const pick = useDefaults('JtAlert');
const color = computed(() => pick<JtAlertColor>('color', props.color, 'info'));
const variant = computed(() => pick<JtAlertVariant>('variant', props.variant, 'tonal'));

// Warnings and errors interrupt screen readers; the rest wait their turn.
const urgent = computed(() => color.value === 'danger' || color.value === 'warning');

const classes = computed(() => [`jt-alert--${color.value}`, `jt-alert--${variant.value}`]);
</script>
