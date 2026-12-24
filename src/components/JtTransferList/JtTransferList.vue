<template>
  <JtFieldShell
    :label="label"
    :label-id="labelId"
    :required="required"
    :error="errorMessage"
    :hint="hint"
    :loading="loading"
    skeleton-height="16rem"
  >
    <div
      class="jt-transfer"
      role="group"
      :aria-labelledby="label ? labelId : undefined"
      @focusout="onFocusOut"
    >
      <template v-for="side in sides" :key="side.name">
        <div v-if="side.name === 'target'" class="jt-transfer__buttons">
          <JtButton
            size="sm"
            variant="tonal"
            :disabled="disabled || !checkedCount.source"
            :aria-label="`Move ${checkedCount.source} to ${targetTitle}`"
            @click="move('source')"
          >
            <svg v-bind="ICON"><path class="jt-transfer__arrow" d="M5 12h14M13 6l6 6-6 6" /></svg>
          </JtButton>
          <JtButton
            size="sm"
            variant="tonal"
            :disabled="disabled || !checkedCount.target"
            :aria-label="`Move ${checkedCount.target} to ${sourceTitle}`"
            @click="move('target')"
          >
            <svg v-bind="ICON"><path class="jt-transfer__arrow" d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </JtButton>
        </div>

        <section
          :ref="(el) => (panels[side.name] = el as HTMLElement | null)"
          class="jt-transfer__panel"
          :class="{ 'jt-transfer__panel--error': hasError && side.name === 'target' }"
          tabindex="-1"
          :aria-label="side.title"
        >
          <header class="jt-transfer__header">
            <label class="jt-choice" :class="{ 'jt-choice--disabled': !side.movable.length }">
              <input
                class="jt-choice__input"
                type="checkbox"
                :checked="side.state === 'all'"
                :indeterminate="side.state === 'some'"
                :disabled="disabled || !side.movable.length"
                @change="toggleAll(side)"
              />
              <span class="jt-choice__box">
                <svg v-if="side.state !== 'none'" class="jt-choice__check" v-bind="CHECK">
                  <path :d="side.state === 'all' ? 'M5 13l4 4L19 7' : 'M6 12h12'" />
                </svg>
              </span>
              <span class="jt-transfer__title">{{ side.title }}</span>
            </label>
            <span class="jt-transfer__count">
              {{ checkedCount[side.name] ? `${checkedCount[side.name]}/` : ''
              }}{{ side.entries.length }}
            </span>
          </header>

          <div v-if="searchable" class="jt-transfer__search">
            <input
              v-model="search[side.name]"
              type="search"
              class="jt-field__input"
              :placeholder="searchPlaceholder"
              :aria-label="`${searchPlaceholder} ${side.title}`"
              :disabled="disabled"
              @keydown.enter.prevent
            />
          </div>

          <ul v-if="side.shown.length" class="jt-transfer__list">
            <li v-for="entry in side.shown" :key="entry.key">
              <label
                class="jt-choice jt-transfer__item"
                :class="{ 'jt-choice--disabled': disabled || entry.disabled }"
                @dblclick="moveOne(side.name, entry)"
              >
                <input
                  class="jt-choice__input"
                  type="checkbox"
                  :checked="checked.has(entry.key)"
                  :disabled="disabled || entry.disabled"
                  @change="toggle(entry)"
                />
                <span class="jt-choice__box">
                  <svg v-if="checked.has(entry.key)" class="jt-choice__check" v-bind="CHECK">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span class="jt-transfer__label">
                  <slot name="item" :item="entry.item" :label="entry.label" :side="side.name">
                    {{ entry.label }}
                  </slot>
                </span>
              </label>
            </li>
          </ul>
          <div v-else class="jt-transfer__empty">
            <slot name="empty" :side="side.name" :search="search[side.name]">
              {{ search[side.name] ? noResultsText : emptyText }}
            </slot>
          </div>
        </section>
      </template>
      <div class="jt-transfer__status" aria-live="polite">{{ announcement }}</div>
    </div>
  </JtFieldShell>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, useId } from 'vue';

import JtButton from '../JtButton/JtButton.vue';
import JtFieldShell from '../internal/JtFieldShell.vue';
import { useField } from '@/composables';
import { deepEqual } from '@/utils/object.util';
import type { ValidationRule } from '@/types';

type SideName = 'source' | 'target';

interface Entry {
  /** Position in `items`: identifies the entry whatever type its value has. */
  key: number;
  item: unknown;
  value: unknown;
  label: string;
  disabled: boolean;
}

interface Side {
  name: SideName;
  title: string;
  entries: Entry[];
  /** Entries that pass the search. */
  shown: Entry[];
  /** Shown entries that can be moved. */
  movable: Entry[];
  state: 'all' | 'some' | 'none';
}

const props = withDefaults(
  defineProps<{
    /** Values of the items in the right-hand list (`v-model`), in the order they were moved. */
    modelValue?: unknown[];
    /** All items, of both lists. */
    items?: unknown[];
    itemValue?: string | ((item: any) => unknown);
    itemLabel?: string | ((item: any) => string);
    /** Property (or function) that marks an item that can't be moved. Defaults to `'disabled'`. */
    itemDisabled?: string | ((item: any) => boolean);
    /** Heading of the left list. */
    sourceTitle?: string;
    /** Heading of the right list. */
    targetTitle?: string;
    /** Add a search field to each list. */
    searchable?: boolean;
    searchPlaceholder?: string;
    emptyText?: string;
    noResultsText?: string;
    label?: string;
    hint?: string;
    name?: string;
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
    itemDisabled: 'disabled',
    sourceTitle: 'Available',
    targetTitle: 'Selected',
    searchPlaceholder: 'Search',
    emptyText: 'Nothing here',
    noResultsText: 'No matches',
  },
);

const emit = defineEmits<{ 'update:modelValue': [value: unknown[]] }>();

defineSlots<{
  item?: (props: { item: any; label: string; side: SideName }) => unknown;
  /** Replaces the text of a list with nothing to show. */
  empty?: (props: { side: SideName; search: string }) => unknown;
}>();

const ICON = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'aria-hidden': true,
} as const;
const CHECK = { ...ICON, width: undefined, height: undefined, 'stroke-width': 3 } as const;

const labelId = useId();

const isObject = (item: unknown): item is Record<string, unknown> =>
  typeof item === 'object' && item !== null;

function read<T>(item: unknown, by: string | ((item: any) => T), primitive: T): T {
  if (typeof by === 'function') return by(item);
  return isObject(item) ? (item[by] as T) : primitive;
}

const entries = computed<Entry[]>(() =>
  props.items.map((item, key) => ({
    key,
    item,
    value: read<unknown>(item, props.itemValue, item),
    label: String(read<unknown>(item, props.itemLabel, item) ?? ''),
    disabled: !!read<unknown>(item, props.itemDisabled, false),
  })),
);

const model = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []));

/* The two lists ------------------------------------------------------------------------------- */

/** Keys of the ticked entries, in both lists. */
const checked = ref(new Set<number>());
const search = reactive<Record<SideName, string>>({ source: '', target: '' });

/** The entries in the right list, in the order of the model. */
const targetEntries = computed(() =>
  model.value.flatMap((value) => entries.value.find((e) => deepEqual(e.value, value)) ?? []),
);

function toSide(name: SideName, title: string, list: Entry[]): Side {
  const text = search[name].trim().toLowerCase();
  const shown = text ? list.filter((e) => e.label.toLowerCase().includes(text)) : list;
  const movable = shown.filter((e) => !e.disabled);
  const count = movable.filter((e) => checked.value.has(e.key)).length;
  const state = count === 0 ? 'none' : count === movable.length ? 'all' : 'some';
  return { name, title, entries: list, shown, movable, state };
}

const sides = computed<Side[]>(() => {
  const chosen = new Set(targetEntries.value);
  return [
    toSide(
      'source',
      props.sourceTitle,
      entries.value.filter((e) => !chosen.has(e)),
    ),
    toSide('target', props.targetTitle, targetEntries.value),
  ];
});

const tickedOn = (name: SideName): Entry[] =>
  sides.value
    .find((side) => side.name === name)!
    .entries.filter((e) => checked.value.has(e.key) && !e.disabled);

const checkedCount = computed(() => ({
  source: tickedOn('source').length,
  target: tickedOn('target').length,
}));

function toggle(entry: Entry): void {
  const next = new Set(checked.value);
  if (!next.delete(entry.key)) next.add(entry.key);
  checked.value = next;
}

/** Tick or untick what the search shows. */
function toggleAll(side: Side): void {
  const next = new Set(checked.value);
  const tick = side.state !== 'all';
  side.movable.forEach((e) => (tick ? next.add(e.key) : next.delete(e.key)));
  checked.value = next;
}

/* Moving -------------------------------------------------------------------------------------- */

const panels: Record<SideName, HTMLElement | null> = { source: null, target: null };
const announcement = ref('');

function transfer(from: SideName, moved: Entry[]): void {
  if (props.disabled || !moved.length) return;
  const next = new Set(checked.value);
  moved.forEach((e) => next.delete(e.key));
  checked.value = next;
  emit(
    'update:modelValue',
    from === 'source'
      ? [...model.value, ...moved.map((e) => e.value)]
      : model.value.filter((value) => !moved.some((e) => deepEqual(e.value, value))),
  );
  const title = from === 'source' ? props.targetTitle : props.sourceTitle;
  announcement.value = `${moved.length} moved to ${title}`;
}

function move(from: SideName): void {
  transfer(from, tickedOn(from));
  // The button is disabled now, which would drop the focus: put it on the list that got the items.
  void nextTick(() => panels[from === 'source' ? 'target' : 'source']?.focus());
}

function moveOne(from: SideName, entry: Entry): void {
  if (!entry.disabled) transfer(from, [entry]);
}

const { errorMessage, hasError, onBlur } = useField<unknown[]>({
  getValue: () => model.value,
  setValue: (value) => emit('update:modelValue', Array.isArray(value) ? value : []),
  rules: () => props.rules,
  name: () => props.name,
  errorMessage: () => props.errorMessages,
});

/** Validate once the focus leaves the whole field, not on the way from one list to the other. */
function onFocusOut(event: FocusEvent): void {
  const group = event.currentTarget as HTMLElement;
  if (event.relatedTarget && !group.contains(event.relatedTarget as Node)) onBlur();
}
</script>
