<template>
  <JtFieldShell
    :label="label"
    :required="required"
    :error="errorMessage"
    :hint="hint"
    :loading="loading"
    skeleton-height="2rem"
  >
    <div
      class="jt-checkbox-group"
      :class="{ 'jt-checkbox-group--column': direction === 'vertical' }"
      role="group"
      :aria-label="label"
    >
      <label
        v-if="selectAll && items.length"
        class="jt-choice jt-checkbox-group__all"
        :class="{ 'jt-choice--disabled': disabled }"
      >
        <input
          class="jt-choice__input"
          type="checkbox"
          :checked="allState === 'all'"
          :indeterminate="allState === 'some'"
          :disabled="disabled"
          @change="toggleAll"
          @blur="onBlur"
        />
        <span class="jt-choice__box">
          <svg
            v-if="allState !== 'none'"
            class="jt-choice__check"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            aria-hidden="true"
          >
            <path :d="allState === 'all' ? 'M5 13l4 4L19 7' : 'M6 12h12'" />
          </svg>
        </span>
        <span>{{ selectAllLabel }}</span>
      </label>

      <label
        v-for="(item, index) in items"
        :key="index"
        class="jt-choice"
        :class="{ 'jt-choice--disabled': disabled }"
      >
        <input
          class="jt-choice__input"
          type="checkbox"
          :name="name"
          :checked="selected[index]"
          :disabled="disabled"
          @change="toggle(index)"
          @blur="onBlur"
        />
        <span class="jt-choice__box">
          <svg
            v-show="selected[index]"
            class="jt-choice__check"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <span>
          <slot name="option" :item="item" :label="resolveLabel(item)" :checked="selected[index]">
            {{ resolveLabel(item) }}
          </slot>
        </span>
      </label>
    </div>
  </JtFieldShell>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import JtFieldShell from '../internal/JtFieldShell.vue';
import { useField } from '@/composables';
import { deepEqual } from '@/utils';
import type { ValidationRule } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Selected values (any type), in the order of `items`. */
    modelValue?: unknown[];
    items?: unknown[];
    itemValue?: string | ((item: any) => unknown);
    itemLabel?: string | ((item: any) => string);
    label?: string;
    hint?: string;
    name?: string;
    direction?: 'horizontal' | 'vertical';
    /** Add a "Select all" checkbox in front of the options. */
    selectAll?: boolean;
    selectAllLabel?: string;
    rules?: ValidationRule<any>[];
    errorMessages?: string;
    required?: boolean;
    loading?: boolean;
    disabled?: boolean;
  }>(),
  {
    modelValue: () => [],
    items: () => [],
    itemValue: 'value',
    itemLabel: 'label',
    direction: 'horizontal',
    selectAllLabel: 'Select all',
  },
);

const emit = defineEmits<{ 'update:modelValue': [value: unknown[]] }>();

const isObject = (item: unknown): item is Record<string, unknown> =>
  typeof item === 'object' && item !== null;

function resolveValue(item: unknown): unknown {
  if (typeof props.itemValue === 'function') return props.itemValue(item);
  return isObject(item) ? item[props.itemValue] : item;
}

function resolveLabel(item: unknown): string {
  if (typeof props.itemLabel === 'function') return props.itemLabel(item);
  return isObject(item) ? String(item[props.itemLabel] ?? '') : String(item);
}

const values = computed(() => props.items.map(resolveValue));
const model = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []));

const selected = computed(() =>
  values.value.map((value) => model.value.some((entry) => deepEqual(entry, value))),
);

const allState = computed<'all' | 'some' | 'none'>(() => {
  const count = selected.value.filter(Boolean).length;
  if (count === 0) return 'none';
  return count === selected.value.length ? 'all' : 'some';
});

/**
 * Builds the new value: the checked options in the order of `items`, then any values the
 * model holds that aren't among the options (kept so they aren't lost silently).
 */
function commit(checked: boolean[]): void {
  const fromItems = values.value.filter((_, index) => checked[index]);
  const others = model.value.filter((entry) => !values.value.some((v) => deepEqual(v, entry)));
  emit('update:modelValue', [...fromItems, ...others]);
}

function toggle(index: number): void {
  const next = [...selected.value];
  next[index] = !next[index];
  commit(next);
}

function toggleAll(): void {
  const check = allState.value !== 'all';
  commit(selected.value.map(() => check));
}

const { errorMessage, onBlur } = useField<unknown[]>({
  getValue: () => model.value,
  setValue: (value) => emit('update:modelValue', Array.isArray(value) ? value : []),
  rules: () => props.rules,
  name: () => props.name,
  errorMessage: () => props.errorMessages,
});
</script>
