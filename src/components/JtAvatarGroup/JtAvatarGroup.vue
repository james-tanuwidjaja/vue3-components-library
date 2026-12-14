<template>
  <span class="jt-avatar-group" role="group" :aria-label="label">
    <JtAvatar
      v-for="(item, index) in shown"
      :key="item.key ?? index"
      :name="item.name"
      :src="item.src"
      :color="item.color"
      :size="size"
      :shape="shape"
      :title="item.name"
    />
    <JtAvatar
      v-if="hiddenCount > 0"
      class="jt-avatar-group__overflow"
      color="neutral"
      :size="size"
      :shape="shape"
      :alt="`${hiddenCount} more`"
      :title="hiddenNames || undefined"
    >
      <slot name="overflow" :count="hiddenCount" :items="hidden">
        <span aria-hidden="true">+{{ hiddenCount }}</span>
      </slot>
    </JtAvatar>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import JtAvatar from '../JtAvatar/JtAvatar.vue';
import { useDefaults } from '@/composables';
import type { JtAvatarItem, JtAvatarShape, JtAvatarSize } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The people to show, in order. */
    items: JtAvatarItem[];
    /**
     * Most avatars shown, counting the "+N" one: with 8 people and `max` 4 you see three
     * avatars and `+5`. Shows everyone by default.
     */
    max?: number;
    /**
     * Total number of people when `items` holds only some of them (e.g. the first page from
     * your API); the "+N" counts the rest.
     */
    total?: number;
    /** Size of every avatar. */
    size?: JtAvatarSize;
    /** Shape of every avatar. */
    shape?: JtAvatarShape;
    /** Text for screen readers, e.g. `'Assignees'`. */
    label?: string;
  }>(),
  {
    max: undefined,
    total: undefined,
    size: undefined,
    shape: undefined,
    label: undefined,
  },
);

defineSlots<{
  /** Replaces the "+N" text, e.g. with a tooltip listing the hidden names. */
  overflow?: (props: { count: number; items: JtAvatarItem[] }) => unknown;
}>();

const pick = useDefaults('JtAvatarGroup');
const size = computed(() => pick<JtAvatarSize | undefined>('size', props.size, undefined));
const shape = computed(() => pick<JtAvatarShape | undefined>('shape', props.shape, undefined));

const count = computed(() => Math.max(props.total ?? 0, props.items.length));

const visibleCount = computed(() => {
  const { max } = props;
  if (max === undefined || count.value <= max) return props.items.length;
  // The "+N" avatar takes one of the `max` places.
  return Math.min(props.items.length, Math.max(0, Math.floor(max) - 1));
});

const shown = computed(() => props.items.slice(0, visibleCount.value));
const hidden = computed(() => props.items.slice(visibleCount.value));
const hiddenCount = computed(() => count.value - visibleCount.value);
const hiddenNames = computed(() =>
  hidden.value
    .map((item) => item.name)
    .filter(Boolean)
    .join(', '),
);
</script>
