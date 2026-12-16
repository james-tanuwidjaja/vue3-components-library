<template>
  <JtFieldShell
    v-bind="rootAttrs()"
    :label="label"
    :required="required"
    :for-id="inputId"
    :label-id="labelId"
    :error="errorMessage"
    :hint="hint"
    :loading="loading"
  >
    <JtPopover v-model:open="open" placement="bottom-start">
      <template #reference>
        <div class="jt-field__control" :class="controlClasses" @click="focusInput">
          <div v-if="multiple && selectedItems.length" class="jt-select__chips">
            <span v-for="(item, i) in selectedItems" :key="i" class="jt-chip">
              {{ resolveLabel(item) }}
              <button
                v-if="!disabled"
                type="button"
                class="jt-chip__remove"
                aria-label="Remove"
                @click.stop="toggleItem(item)"
              >
                &times;
              </button>
            </span>
            <input ref="input" v-bind="{ ...inputAttrs, ...controlAria() }" v-model="query" />
          </div>
          <input v-else v-bind="{ ...inputAttrs, ...controlAria() }" v-model="query" />

          <JtSpinner v-if="busy" size="sm" label="" />
          <button
            v-if="clearable && hasValue && !disabled"
            type="button"
            class="jt-calendar__nav"
            aria-label="Clear"
            @click.stop="clear"
          >
            &times;
          </button>
        </div>
      </template>

      <ul :id="listId" class="jt-select__options" role="listbox" :aria-multiselectable="multiple">
        <li
          v-for="(item, index) in options"
          :id="`${listId}-${index}`"
          :key="index"
          class="jt-select__option"
          :class="{
            'jt-select__option--active': index === activeIndex,
            'jt-select__option--selected': isSelected(item),
          }"
          role="option"
          :aria-selected="isSelected(item)"
          @mousedown.prevent
          @click="pickItem(item)"
          @mousemove="activeIndex = index"
        >
          <slot name="option" :item="item" :label="resolveLabel(item)">
            {{ resolveLabel(item) }}
          </slot>
        </li>
        <li v-if="!options.length" class="jt-select__empty">
          <slot v-if="status === 'error'" name="error" :retry="retry">
            {{ errorText }}
            <button type="button" class="jt-autocomplete__retry" @click="retry">
              {{ retryText }}
            </button>
          </slot>
          <template v-else-if="busy">{{ searchingText }}</template>
          <slot v-else name="no-data" :query="query">{{ noDataText }}</slot>
        </li>
      </ul>
    </JtPopover>
  </JtFieldShell>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useId, useTemplateRef, watch } from 'vue';

import JtFieldShell from '../internal/JtFieldShell.vue';
import JtPopover from '../internal/JtPopover.vue';
import JtSpinner from '../JtSpinner/JtSpinner.vue';
import { useControlAria, useDefaults, useField } from '@/composables';
import { deepEqual } from '@/utils';
import type { JtAutocompleteSearch, JtDensity, ValidationRule } from '@/types';

// aria-label and friends go to the control, not the wrapper (see useControlAria).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Selected value: the item's value, or the whole item with `returnObject`. */
    modelValue?: unknown;
    /** Options to filter as you type. With `search` or `noFilter`, the results you load. */
    items?: unknown[];
    /**
     * Loads the options for a query from your API. The component waits `debounce` ms after
     * typing, shows a spinner, ignores and aborts out-of-date searches, and shows errors.
     */
    search?: JtAutocompleteSearch<any>;
    /**
     * Items for the current value, so their labels show before any search, e.g. on an edit
     * page whose model holds only an id.
     */
    initialItems?: unknown[];
    /** Key (or getter) for an item's value. Defaults to `'value'`. */
    itemValue?: string | ((item: any) => unknown);
    /** Key (or getter) for an item's label. Defaults to `'label'`. */
    itemLabel?: string | ((item: any) => string);
    /** Make `modelValue` the whole item (or items) instead of its value. */
    returnObject?: boolean;
    /** Allow picking several items; `modelValue` becomes an array. */
    multiple?: boolean;
    /**
     * Show `items` as they are: you filter them yourself in the `search` event. Implied by
     * the `search` prop.
     */
    noFilter?: boolean;
    /** Show that your `search` event handler is loading. Not needed with the `search` prop. */
    searching?: boolean;
    /** Wait this long, in ms, after the last key before searching. */
    debounce?: number;
    /** Characters needed before options show. Defaults to 1 when searching, else 0. */
    minChars?: number;
    label?: string;
    placeholder?: string;
    hint?: string;
    name?: string;
    clearable?: boolean;
    noDataText?: string;
    searchingText?: string;
    errorText?: string;
    retryText?: string;
    rules?: ValidationRule<any>[];
    errorMessages?: string;
    required?: boolean;
    /** Replace the field with a skeleton while the form loads. */
    loading?: boolean;
    disabled?: boolean;
    density?: JtDensity;
  }>(),
  {
    items: () => [],
    search: undefined,
    initialItems: () => [],
    itemValue: 'value',
    itemLabel: 'label',
    debounce: 300,
    minChars: undefined,
    noDataText: 'No results',
    searchingText: 'Searching\u2026',
    errorText: "Couldn't load results.",
    retryText: 'Try again',
    density: undefined,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: unknown];
  /** The query after `debounce`, when there is no `search` prop: load and pass `items`. */
  search: [query: string];
}>();

const inputId = useId();
const labelId = `${inputId}-label`;
const { rootAttrs, controlAria } = useControlAria();
const listId = useId();
const pick = useDefaults('JtAutocomplete');
const density = computed(() => pick<JtDensity>('density', props.density, 'comfortable'));

const open = ref(false);
const focused = ref(false);
const query = ref('');
const activeIndex = ref(0);
const results = shallowRef<unknown[]>([]);
const status = ref<'idle' | 'loading' | 'error'>('idle');
// Every item seen (initial, loaded or picked), so a value's label can be found later.
const known = shallowRef<unknown[]>([]);

const remote = computed(() => !!props.search);
const filters = computed(() => !remote.value && !props.noFilter);
const minChars = computed(() => props.minChars ?? (filters.value ? 0 : 1));
const busy = computed(() => status.value === 'loading' || props.searching);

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

/** What the model stores for an item. */
const toModel = (item: unknown): unknown => (props.returnObject ? item : resolveValue(item));

function remember(items: unknown[]): void {
  const added = items.filter(
    (item) => !known.value.some((seen) => deepEqual(resolveValue(seen), resolveValue(item))),
  );
  if (added.length) known.value = [...known.value, ...added];
}

watch(
  () => [props.initialItems, props.items],
  () => remember([...props.initialItems, ...props.items]),
  {
    immediate: true,
  },
);

/** The item for a model entry; a value no item is known for shows as itself. */
function itemFor(entry: unknown): unknown {
  if (props.returnObject) return entry;
  return known.value.find((item) => deepEqual(resolveValue(item), entry)) ?? entry;
}

const modelEntries = computed<unknown[]>(() => {
  if (props.multiple) return Array.isArray(props.modelValue) ? props.modelValue : [];
  return props.modelValue === null || props.modelValue === undefined ? [] : [props.modelValue];
});
const selectedItems = computed(() => modelEntries.value.map(itemFor));
const hasValue = computed(() => modelEntries.value.length > 0);
const selectedLabel = computed(() =>
  !props.multiple && selectedItems.value.length ? resolveLabel(selectedItems.value[0]) : '',
);

function isSelected(item: unknown): boolean {
  const value = resolveValue(item);
  return modelEntries.value.some((entry) =>
    deepEqual(props.returnObject ? resolveValue(entry) : entry, value),
  );
}

const options = computed(() => {
  if (remote.value) return results.value;
  if (!filters.value || !query.value.trim()) return props.items;
  const text = query.value.trim().toLowerCase();
  return props.items.filter((item) => resolveLabel(item).toLowerCase().includes(text));
});

/* Searching ---------------------------------------------------------------------------- */

let timer: ReturnType<typeof setTimeout> | undefined;
let controller: AbortController | null = null;

function cancelSearch(): void {
  clearTimeout(timer);
  timer = undefined;
  controller?.abort();
  controller = null;
  if (status.value === 'loading') status.value = 'idle';
}

async function runSearch(text: string): Promise<void> {
  if (!props.search) {
    emit('search', text);
    return;
  }
  controller?.abort();
  const mine = (controller = new AbortController());
  status.value = 'loading';
  try {
    const found = await props.search(text, { signal: mine.signal });
    if (mine !== controller) return;
    results.value = found;
    remember(found);
    status.value = 'idle';
  } catch {
    if (mine !== controller) return;
    results.value = [];
    status.value = 'error';
  } finally {
    if (mine === controller) controller = null;
  }
}

function retry(): void {
  void runSearch(query.value.trim());
}

// The text the user typed; the input shows the selected label again when it isn't theirs.
let typing = false;

watch(query, (text) => {
  if (!typing) return;
  activeIndex.value = 0;
  const trimmed = text.trim();
  if (trimmed.length < minChars.value) {
    cancelSearch();
    results.value = [];
    open.value = false;
    return;
  }
  open.value = true;
  if (filters.value) return;
  clearTimeout(timer);
  timer = setTimeout(() => void runSearch(trimmed), props.debounce);
});

function showLabel(): void {
  typing = false;
  query.value = props.multiple ? '' : selectedLabel.value;
}

watch(selectedLabel, () => {
  if (!focused.value || !typing) showLabel();
});
showLabel();

/* Picking ------------------------------------------------------------------------------ */

function toggleItem(item: unknown): void {
  const value = resolveValue(item);
  const next = isSelected(item)
    ? modelEntries.value.filter(
        (entry) => !deepEqual(props.returnObject ? resolveValue(entry) : entry, value),
      )
    : [...modelEntries.value, toModel(item)];
  emit('update:modelValue', next);
}

function pickItem(item: unknown): void {
  remember([item]);
  if (props.multiple) {
    toggleItem(item);
    showLabel();
    return;
  }
  emit('update:modelValue', toModel(item));
  open.value = false;
  typing = false;
  query.value = resolveLabel(item);
}

function clear(): void {
  emit('update:modelValue', props.multiple ? [] : null);
  cancelSearch();
  typing = false;
  query.value = '';
  open.value = false;
}

/* Input -------------------------------------------------------------------------------- */

const inputRef = useTemplateRef<HTMLInputElement>('input');

function focusInput(event: MouseEvent): void {
  if (props.disabled) return;
  const input = (event.currentTarget as HTMLElement).querySelector('input');
  input?.focus();
}

function openMenu(): void {
  if (props.disabled || query.value.trim().length < minChars.value) return;
  open.value = true;
}

function onFocus(): void {
  focused.value = true;
  // Local options can show right away; remote ones wait for typing.
  if (filters.value && minChars.value === 0) openMenu();
}

function onBlur(): void {
  focused.value = false;
  open.value = false;
  cancelSearch();
  showLabel();
  onFieldBlur();
}

function onInput(): void {
  typing = true;
}

function onKeydown(event: KeyboardEvent): void {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      if (!open.value) openMenu();
      else activeIndex.value = Math.min(activeIndex.value + 1, options.value.length - 1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      activeIndex.value = Math.max(activeIndex.value - 1, 0);
      break;
    case 'Enter':
      if (open.value && options.value[activeIndex.value] !== undefined) {
        event.preventDefault();
        pickItem(options.value[activeIndex.value]);
      }
      break;
    case 'Escape':
      if (open.value) {
        event.preventDefault();
        open.value = false;
      }
      break;
    case 'Backspace':
      if (props.multiple && !query.value && modelEntries.value.length) {
        emit('update:modelValue', modelEntries.value.slice(0, -1));
      }
      break;
  }
}

const inputAttrs = computed(() => ({
  id: inputId,
  class: 'jt-select__search jt-autocomplete__input',
  type: 'text',
  role: 'combobox',
  autocomplete: 'off',
  name: props.name,
  disabled: props.disabled,
  placeholder: props.multiple && selectedItems.value.length ? '' : props.placeholder,
  'aria-autocomplete': 'list' as const,
  'aria-expanded': open.value,
  'aria-controls': listId,
  'aria-activedescendant':
    open.value && options.value.length ? `${listId}-${activeIndex.value}` : undefined,
  onFocus,
  onBlur,
  onInput,
  onKeydown,
}));

const {
  errorMessage,
  hasError,
  onBlur: onFieldBlur,
} = useField<unknown>({
  getValue: () => props.modelValue,
  setValue: (value) => emit('update:modelValue', value),
  rules: () => props.rules,
  name: () => props.name,
  errorMessage: () => props.errorMessages,
});

onBeforeUnmount(cancelSearch);

defineExpose({
  /** Focus the input. */
  focus: () => inputRef.value?.focus(),
});

const controlClasses = computed(() => [
  `jt-field__control--${density.value}`,
  {
    'jt-field__control--error': hasError.value,
    'jt-field__control--disabled': props.disabled,
  },
]);
</script>
