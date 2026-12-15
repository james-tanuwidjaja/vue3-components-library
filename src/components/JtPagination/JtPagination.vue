<template>
  <nav class="jt-pagination-bar" :aria-label="label">
    <span v-if="showRange" class="jt-pagination-bar__range">
      <slot name="range" :start="range.start" :end="range.end" :total="total">
        {{ rangeText }}
      </slot>
    </span>

    <label v-if="pageSizeOptions?.length" class="jt-pagination-bar__size">
      {{ pageSizeLabel }}
      <select
        class="jt-pagination-bar__select"
        :value="pageSize"
        :disabled="disabled"
        @change="onPageSize"
      >
        <option v-for="option in sizeOptions" :key="option" :value="option">{{ option }}</option>
      </select>
    </label>

    <JtTablePagination
      :model-value="current"
      :total-pages="totalPages"
      :disabled="disabled"
      @update:model-value="setPage"
    />
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import JtTablePagination from '../internal/JtTablePagination.vue';

const props = withDefaults(
  defineProps<{
    /** Current page, from 1. Bind with `v-model:page`. */
    page?: number;
    /** Total number of items across all pages. */
    total: number;
    /** Items per page. Bind with `v-model:page-size` when you show `page-size-options`. */
    pageSize?: number;
    /** Choices for the "Per page" picker. The picker is hidden without them. */
    pageSizeOptions?: number[];
    /** Label in front of the page size picker. */
    pageSizeLabel?: string;
    /** Show the "1-10 of 250" text. */
    showRange?: boolean;
    disabled?: boolean;
    /** Accessible name of the navigation landmark. */
    label?: string;
  }>(),
  {
    page: 1,
    pageSize: 10,
    pageSizeOptions: undefined,
    pageSizeLabel: 'Per page',
    showRange: true,
    label: 'Pagination',
  },
);

const emit = defineEmits<{
  'update:page': [page: number];
  'update:pageSize': [pageSize: number];
  /** Fires once for every page or page size change, handy for loading a page from an API. */
  change: [value: { page: number; pageSize: number }];
}>();

const size = computed(() => Math.max(1, Math.floor(props.pageSize) || 1));
const totalPages = computed(() => Math.max(1, Math.ceil(Math.max(0, props.total) / size.value)));
const current = computed(() =>
  Math.min(Math.max(Math.floor(props.page) || 1, 1), totalPages.value),
);

const range = computed(() => {
  const total = Math.max(0, props.total);
  if (total === 0) return { start: 0, end: 0 };
  const start = (current.value - 1) * size.value + 1;
  return { start, end: Math.min(start + size.value - 1, total) };
});

const rangeText = computed(() =>
  props.total > 0 ? `${range.value.start}\u2013${range.value.end} of ${props.total}` : '0 of 0',
);

// Keep the current page size in the list even when the caller's options leave it out.
const sizeOptions = computed(() => {
  const options = props.pageSizeOptions ?? [];
  return options.includes(size.value) ? options : [...options, size.value].sort((a, b) => a - b);
});

function setPage(page: number): void {
  emit('update:page', page);
  emit('change', { page, pageSize: size.value });
}

/** A new page size keeps the first item of the current page in view. */
function onPageSize(event: Event): void {
  const next = Number((event.target as HTMLSelectElement).value);
  if (!next || next === size.value) return;
  const firstItem = (current.value - 1) * size.value;
  const page = Math.floor(firstItem / next) + 1;
  emit('update:pageSize', next);
  if (page !== current.value) emit('update:page', page);
  emit('change', { page, pageSize: next });
}
</script>
