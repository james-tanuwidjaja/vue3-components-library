<template>
  <JtSelect
    v-if="column.type === 'select'"
    :model-value="modelValue"
    :items="column.items ?? []"
    :item-value="column.itemValue"
    :item-label="column.itemLabel"
    density="compact"
    clearable
    placeholder="Filter"
    @update:model-value="emit('update:modelValue', $event)"
  />
  <JtSelect
    v-else-if="column.type === 'boolean'"
    :model-value="modelValue"
    :items="booleanItems"
    density="compact"
    clearable
    placeholder="Filter"
    @update:model-value="emit('update:modelValue', $event)"
  />
  <JtDateRangePicker
    v-else-if="column.type === 'date' && column.filter === 'range'"
    :model-value="(modelValue as JtDateRange) ?? null"
    density="compact"
    clearable
    placeholder="Filter"
    @update:model-value="emit('update:modelValue', $event)"
  />
  <JtDatePicker
    v-else-if="column.type === 'date'"
    :model-value="(modelValue as string) ?? null"
    density="compact"
    clearable
    placeholder="Filter"
    @update:model-value="emit('update:modelValue', $event)"
  />
  <div v-else-if="column.type === 'money'" class="jt-table__money-filter">
    <JtMoneyField
      :model-value="range.min ?? null"
      :thousands="money.thousands"
      :decimal="money.decimal"
      :precision="money.precision"
      density="compact"
      :placeholder="minLabel"
      @update:model-value="setBound('min', $event)"
    />
    <JtMoneyField
      :model-value="range.max ?? null"
      :thousands="money.thousands"
      :decimal="money.decimal"
      :precision="money.precision"
      density="compact"
      :placeholder="maxLabel"
      @update:model-value="setBound('max', $event)"
    />
  </div>
  <JtNumberField
    v-else-if="column.type === 'number'"
    :model-value="(modelValue as number) ?? null"
    density="compact"
    placeholder="Filter"
    @update:model-value="emit('update:modelValue', $event)"
  />
  <JtTextField
    v-else
    :model-value="(modelValue as string) ?? ''"
    density="compact"
    placeholder="Filter"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';

import JtTextField from '../JtTextField/JtTextField.vue';
import JtNumberField from '../JtNumberField/JtNumberField.vue';
import JtDatePicker from '../JtDatePicker/JtDatePicker.vue';
import JtDateRangePicker from '../JtDateRangePicker/JtDateRangePicker.vue';
import JtSelect from '../JtSelect/JtSelect.vue';
import JtMoneyField from '../JtMoneyField/JtMoneyField.vue';
import { useJtConfig } from '@/composables';
import { resolveMoneyOptions } from '@/utils';
import type { JtDateRange, JtMoneyRange, JtTableColumn } from '@/types';

const props = withDefaults(
  defineProps<{
    column: JtTableColumn;
    modelValue: unknown;
    minLabel?: string;
    maxLabel?: string;
  }>(),
  { minLabel: 'Min', maxLabel: 'Max' },
);

const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>();

const config = useJtConfig();
const money = computed(() => resolveMoneyOptions(props.column, config.locale.money));
const range = computed(() => (props.modelValue ?? {}) as JtMoneyRange);

/** A money filter is `{ min, max }`; with both ends empty it is cleared (`null`). */
function setBound(bound: 'min' | 'max', value: number | null): void {
  const next = { ...range.value, [bound]: value };
  emit('update:modelValue', next.min == null && next.max == null ? null : next);
}

const booleanItems = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
];
</script>
