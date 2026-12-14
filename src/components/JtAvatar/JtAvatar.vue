<template>
  <span
    class="jt-avatar"
    :class="classes"
    :style="style"
    role="img"
    :aria-label="accessibleName || undefined"
    :aria-hidden="accessibleName ? undefined : 'true'"
  >
    <img
      v-if="showImage"
      class="jt-avatar__image"
      :src="src"
      alt=""
      draggable="false"
      @error="failed = true"
    />
    <slot v-else>
      <span v-if="initials" aria-hidden="true">{{ initials }}</span>
      <svg
        v-else
        class="jt-avatar__icon"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z"
        />
      </svg>
    </slot>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { useDefaults } from '@/composables';
import { getAvatarHue, getInitials } from '@/utils';
import type { JtAvatarColor, JtAvatarShape, JtAvatarSize, JtStatusColorName } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The person's name: gives the initials, the color and the text for screen readers. */
    name?: string;
    /** Picture URL. The initials show while it's missing or if it fails to load. */
    src?: string;
    /** Text for screen readers; defaults to `name`. */
    alt?: string;
    /** `xs` (24 px), `sm` (32), `md` (40, default), `lg` (48), `xl` (64), or a number of pixels. */
    size?: JtAvatarSize;
    /** `circle` (default) or `rounded` (rounded corners). */
    shape?: JtAvatarShape;
    /**
     * Initials background: a built-in color name or any CSS color. Picked from `name` by
     * default, so the same person always gets the same color.
     */
    color?: JtAvatarColor;
  }>(),
  {
    name: undefined,
    src: undefined,
    alt: undefined,
    size: undefined,
    shape: undefined,
    color: undefined,
  },
);

defineSlots<{
  /** Replaces the initials, e.g. with an icon. */
  default?: () => unknown;
}>();

const BUILT_IN_COLORS: readonly JtStatusColorName[] = [
  'primary',
  'secondary',
  'success',
  'danger',
  'warning',
  'info',
  'neutral',
];
const NAMED_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];

const pick = useDefaults('JtAvatar');
const size = computed(() => pick<JtAvatarSize>('size', props.size, 'md'));
const shape = computed(() => pick<JtAvatarShape>('shape', props.shape, 'circle'));

// A new picture gets a new chance to load.
const failed = ref(false);
watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);

const showImage = computed(() => !!props.src && !failed.value);
const initials = computed(() => getInitials(props.name));
const accessibleName = computed(() => props.alt ?? props.name ?? '');
const isBuiltInColor = computed(() => BUILT_IN_COLORS.includes(props.color as JtStatusColorName));

const classes = computed(() => {
  const list: string[] = [`jt-avatar--${shape.value}`];
  if (typeof size.value === 'string' && NAMED_SIZES.includes(size.value)) {
    list.push(`jt-avatar--${size.value}`);
  }
  if (showImage.value) list.push('jt-avatar--image');
  else if (isBuiltInColor.value) list.push(`jt-avatar--${props.color}`);
  else if (!props.color) {
    // No name to pick a color from: a grey person icon.
    list.push(initials.value ? `jt-avatar--hue-${getAvatarHue(props.name)}` : 'jt-avatar--neutral');
  }
  return list;
});

const style = computed(() => {
  const result: Record<string, string> = {};
  if (typeof size.value === 'number') result['--_avatar-size'] = `${size.value}px`;
  if (props.color && !isBuiltInColor.value && !showImage.value) {
    result['--_avatar-bg'] = props.color;
  }
  return result;
});
</script>
