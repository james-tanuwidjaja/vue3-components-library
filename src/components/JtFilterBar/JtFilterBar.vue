<template>
  <div class="jt-filter-bar" role="search" :aria-label="label">
    <div class="jt-filter-bar__fields">
      <div
        v-for="filter in filters"
        :key="filter.key"
        class="jt-filter-bar__field"
        :style="filter.width ? { flex: `0 1 ${filter.width}` } : undefined"
      >
        <slot
          :name="`filter-${filter.key}`"
          :filter="filter"
          :value="values[filter.key] ?? null"
          :update="(value: unknown) => set(filter.key, value)"
        >
          <JtSelect
            v-if="filter.type === 'select'"
            :model-value="values[filter.key] ?? (filter.multiple ? [] : null)"
            :items="filter.items"
            :item-value="filter.itemValue"
            :item-label="filter.itemLabel"
            :multiple="filter.multiple"
            :label="filter.label"
            :placeholder="filter.placeholder"
            :disabled="disabled"
            :density="density"
            clearable
            @update:model-value="set(filter.key, $event)"
          />
          <JtDatePicker
            v-else-if="filter.type === 'date'"
            :model-value="values[filter.key] ?? null"
            :label="filter.label"
            :placeholder="filter.placeholder"
            :disabled="disabled"
            :density="density"
            clearable
            @update:model-value="set(filter.key, $event)"
          />
          <JtDateRangePicker
            v-else-if="filter.type === 'date-range'"
            :model-value="values[filter.key] ?? null"
            :label="filter.label"
            :placeholder="filter.placeholder"
            :disabled="disabled"
            :density="density"
            presets
            clearable
            @update:model-value="set(filter.key, $event)"
          />
          <JtCheckbox
            v-else-if="filter.type === 'boolean'"
            class="jt-filter-bar__check"
            :model-value="values[filter.key] === true"
            :label="filter.label"
            :disabled="disabled"
            @update:model-value="set(filter.key, $event)"
          />
          <JtTextField
            v-else
            :model-value="typed[filter.key] ?? values[filter.key] ?? ''"
            :label="filter.label"
            :placeholder="filter.placeholder"
            :disabled="disabled"
            :density="density"
            @update:model-value="type(filter.key, $event)"
            @keydown.enter.prevent="flush"
          />
        </slot>
      </div>
    </div>

    <div class="jt-filter-bar__actions">
      <JtButton
        v-if="activeCount"
        size="sm"
        variant="text"
        color="secondary"
        :disabled="disabled"
        @click="clear"
      >
        {{ clearLabel }} ({{ activeCount }})
      </JtButton>

      <JtPopover
        v-if="saved"
        :open="menuOpen"
        placement="bottom-end"
        :match-width="false"
        @update:open="menuOpen = $event"
      >
        <template #reference>
          <JtButton
            size="sm"
            variant="outlined"
            color="secondary"
            :disabled="disabled"
            :aria-expanded="menuOpen"
            @click="toggleMenu"
          >
            {{ current?.name ?? savedLabel }}
            <template #append>
              <svg
                class="jt-field__chevron"
                :class="{ 'jt-field__chevron--open': menuOpen }"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </template>
          </JtButton>
        </template>

        <div class="jt-filter-bar__menu" role="group" :aria-label="savedLabel">
          <ul v-if="saved.length" class="jt-filter-bar__saved">
            <li v-for="entry in saved" :key="entry.name">
              <button
                type="button"
                class="jt-filter-bar__apply"
                :aria-pressed="entry === current"
                @click="apply(entry)"
              >
                {{ entry.name }}
              </button>
              <button
                type="button"
                class="jt-calendar__nav"
                :aria-label="`Delete ${entry.name}`"
                @click="remove(entry)"
              >
                &times;
              </button>
            </li>
          </ul>
          <p v-else class="jt-filter-bar__none">{{ noSavedText }}</p>

          <div class="jt-filter-bar__save" @keydown.enter.prevent="save">
            <JtTextField
              v-model="name"
              :label="saveLabel"
              :placeholder="namePlaceholder"
              :disabled="!activeCount"
              density="compact"
            />
            <JtButton size="sm" :disabled="!activeCount || !name.trim()" @click="save">
              {{ replaces ? 'Replace' : 'Save' }}
            </JtButton>
          </div>
        </div>
      </JtPopover>

      <slot name="actions" :values="values" :active-count="activeCount" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref } from 'vue';

import JtButton from '../JtButton/JtButton.vue';
import JtCheckbox from '../JtCheckbox/JtCheckbox.vue';
import JtDatePicker from '../JtDatePicker/JtDatePicker.vue';
import JtDateRangePicker from '../JtDateRangePicker/JtDateRangePicker.vue';
import JtSelect from '../JtSelect/JtSelect.vue';
import JtTextField from '../JtTextField/JtTextField.vue';
import JtPopover from '../internal/JtPopover.vue';
import { JT_FORM_KEY } from '@/constants';
import { useDefaults } from '@/composables';
import { deepClone, deepEqual } from '@/utils/object.util';
import type { JtDensity, JtFilterField, JtFilterValues, JtSavedFilter } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The set filters by key (`v-model`). A filter that is empty is left out of the object. */
    modelValue?: JtFilterValues;
    /** The filters, in order. */
    filters: JtFilterField[];
    /**
     * Saved filters (`v-model:saved`): adds a menu to apply, save and delete them. You keep the
     * list, e.g. in your API or localStorage.
     */
    saved?: JtSavedFilter[];
    /** Pause in typing, in milliseconds, before a text filter updates the model. */
    debounce?: number;
    disabled?: boolean;
    density?: JtDensity;
    clearLabel?: string;
    /** Text of the saved filters button when none of them is in use. */
    savedLabel?: string;
    saveLabel?: string;
    namePlaceholder?: string;
    noSavedText?: string;
    /** Accessible name of the bar. */
    label?: string;
  }>(),
  {
    modelValue: () => ({}),
    saved: undefined,
    debounce: 300,
    disabled: false,
    density: undefined,
    clearLabel: 'Clear',
    savedLabel: 'Saved filters',
    saveLabel: 'Save these filters as',
    namePlaceholder: 'Name',
    noSavedText: 'No saved filters yet',
    label: 'Filters',
  },
);

const emit = defineEmits<{
  'update:modelValue': [values: JtFilterValues];
  'update:saved': [saved: JtSavedFilter[]];
}>();

// Filters aren't form values: keep their fields out of an enclosing JtForm's dirty check.
provide(JT_FORM_KEY, null as never);

const pick = useDefaults('JtFilterBar');
const density = computed(() => pick<JtDensity>('density', props.density, 'compact'));

const isEmpty = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  value === '' ||
  value === false ||
  (Array.isArray(value) && value.length === 0);

/** The model without its empty filters. */
const values = computed<JtFilterValues>(() => withoutEmpty(props.modelValue ?? {}));

function withoutEmpty(source: JtFilterValues): JtFilterValues {
  return Object.fromEntries(Object.entries(source).filter(([, value]) => !isEmpty(value)));
}

const activeCount = computed(
  () => new Set([...Object.keys(values.value), ...Object.keys(withoutEmpty(typed.value))]).size,
);

/* Typing -------------------------------------------------------------------------------------- */

/** Text typed but not in the model yet, by filter key. */
const typed = ref<Record<string, string>>({});
let timer: ReturnType<typeof setTimeout> | undefined;

function update(changes: JtFilterValues): void {
  clearTimeout(timer);
  const next = withoutEmpty({ ...values.value, ...typed.value, ...changes });
  typed.value = {};
  if (!deepEqual(next, values.value)) emit('update:modelValue', next);
}

const set = (key: string, value: unknown): void => update({ [key]: value });
const flush = (): void => update({});

function type(key: string, text: string): void {
  typed.value = { ...typed.value, [key]: text };
  clearTimeout(timer);
  timer = setTimeout(flush, props.debounce);
}

onBeforeUnmount(() => clearTimeout(timer));

function replaceAll(next: JtFilterValues): void {
  clearTimeout(timer);
  typed.value = {};
  emit('update:modelValue', next);
}

const clear = (): void => replaceAll({});

/* Saved filters ------------------------------------------------------------------------------- */

const menuOpen = ref(false);
const name = ref('');

/** The saved filter that matches what is set now. */
const current = computed(() =>
  props.saved?.find((entry) => deepEqual(withoutEmpty(entry.values), values.value)),
);
const replaces = computed(() => props.saved?.some((entry) => entry.name === name.value.trim()));

function toggleMenu(): void {
  flush();
  name.value = '';
  menuOpen.value = !menuOpen.value;
}

function apply(entry: JtSavedFilter): void {
  menuOpen.value = false;
  replaceAll(withoutEmpty(deepClone(entry.values)));
}

/** Saving under a name that is taken replaces that filter. */
function save(): void {
  const title = name.value.trim();
  if (!title || !activeCount.value) return;
  const entry: JtSavedFilter = { name: title, values: deepClone(values.value) };
  const list = props.saved ?? [];
  emit(
    'update:saved',
    replaces.value ? list.map((s) => (s.name === title ? entry : s)) : [...list, entry],
  );
  menuOpen.value = false;
}

function remove(entry: JtSavedFilter): void {
  emit('update:saved', props.saved?.filter((s) => s !== entry) ?? []);
}
</script>
