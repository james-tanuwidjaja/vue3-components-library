<template>
  <div
    class="jt-description-list"
    :class="[`jt-description-list--${layout}`, { 'jt-description-list--divided': divided }]"
  >
    <dl class="jt-description-list__grid" :style="{ '--_dl-columns': String(columns) }">
      <div
        v-for="item in visibleItems"
        :key="item.key"
        class="jt-description-list__item"
        :style="spanStyle(item)"
      >
        <dt class="jt-description-list__label">
          <slot :name="`label-${item.key}`" :item="item">{{ item.label }}</slot>
        </dt>
        <dd
          class="jt-description-list__value"
          :class="{ 'jt-description-list__value--empty': isEmpty(item) && !hasValueSlot(item) }"
        >
          <slot
            :name="`item-${item.key}`"
            :value="valueOf(item)"
            :formatted="display(item)"
            :item="item"
            :data="data"
          >
            {{ isEmpty(item) ? emptyText : display(item) }}
          </slot>
        </dd>
      </div>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';

import { useDefaults, useJtConfig } from '@/composables';
import { formatCellValue } from '@/utils';
import type { JtDescriptionItem, JtDescriptionListLayout, JtTableColumn } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The labels and values, in order. */
    items: JtDescriptionItem[];
    /** A record to read values from: an item without `value` shows `data[item.key]`. */
    data?: Record<string, any>;
    /** Columns on a wide screen (default `2`). A narrow container always shows one. */
    columns?: number;
    /** Labels above each value (`vertical`, default) or in a column beside them (`horizontal`). */
    layout?: JtDescriptionListLayout;
    /** Lines between the items. */
    divided?: boolean;
    /** What an empty value (`null`, `undefined`, `''`) shows. */
    emptyText?: string;
  }>(),
  {
    data: undefined,
    columns: undefined,
    layout: undefined,
    divided: undefined,
    emptyText: undefined,
  },
);

const slots = useSlots();

const config = useJtConfig();
const pick = useDefaults('JtDescriptionList');
const columns = computed(() => Math.max(1, Math.floor(pick<number>('columns', props.columns, 2))));
const layout = computed(() => pick<JtDescriptionListLayout>('layout', props.layout, 'vertical'));
const divided = computed(() => pick<boolean>('divided', props.divided, false));
const emptyText = computed(() => pick<string>('emptyText', props.emptyText, '\u2014'));

const visibleItems = computed(() => props.items.filter((item) => !item.hidden));

function valueOf(item: JtDescriptionItem): unknown {
  return item.value !== undefined ? item.value : props.data?.[item.key];
}

function display(item: JtDescriptionItem): string {
  // The same formatting as a table column of that type.
  return formatCellValue(
    valueOf(item),
    item as JtTableColumn,
    props.data ?? {},
    config.locale.money,
  );
}

function isEmpty(item: JtDescriptionItem): boolean {
  return display(item) === '';
}

function hasValueSlot(item: JtDescriptionItem): boolean {
  return !!slots[`item-${item.key}`];
}

function spanStyle(item: JtDescriptionItem): Record<string, string> | undefined {
  if (!item.span || item.span <= 1) return undefined;
  return { gridColumn: `span ${Math.min(Math.floor(item.span), columns.value)}` };
}
</script>
