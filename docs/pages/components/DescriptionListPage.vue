<template>
  <DocPage
    eyebrow="Data"
    title="Description List"
    since="0.13.0"
    lead="A read-only grid of labels and values for detail pages."
  >
    <p>
      Give the fields as
      <code>items</code>
      and the record as
      <code>data</code>
      : each item shows
      <code>data[item.key]</code>
      , formatted the way a table column of the same
      <code>type</code>
      would be (
      <code>boolean</code>
      as Yes or No,
      <code>select</code>
      as the option's label), or with your own
      <code>format</code>
      . An item with a
      <code>value</code>
      doesn't need a record. Empty values show
      <code>&mdash;</code>
      . In a narrow container, such as a phone or a drawer, the list falls back to one column.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="From a record"
      description="Types and format as on table columns; span: 2 gives the notes the full width."
    />
    <DocExample
      :component="Layouts"
      :source="LayoutsSrc"
      title="Columns and layouts"
      description="columns sets the grid; layout='horizontal' puts the labels in a column beside the values; divided adds lines."
    />
    <DocExample
      :component="Slots"
      :source="SlotsSrc"
      title="Custom values"
      description="An item-<key> slot renders a value your way, here a status chip and avatars."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Item (JtDescriptionItem)" :rows="apiItem" />
    <DocApiTable title="Slots" :rows="apiSlots" />
    <DocApiTable title="CSS variables" :rows="apiCss" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/description-list/Basic.vue';
import BasicSrc from '../../examples/description-list/Basic.vue?raw';
import Layouts from '../../examples/description-list/Layouts.vue';
import LayoutsSrc from '../../examples/description-list/Layouts.vue?raw';
import Slots from '../../examples/description-list/Slots.vue';
import SlotsSrc from '../../examples/description-list/Slots.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'items', type: 'JtDescriptionItem[]', description: 'The labels and values, in order.' },
  {
    name: 'data',
    type: 'Record<string, any>',
    description: 'A record to read values from: an item without value shows data[item.key].',
  },
  {
    name: 'columns',
    type: 'number',
    default: '2',
    description: 'Columns on a wide screen. A container narrower than 32rem shows one.',
  },
  {
    name: 'layout',
    type: "'vertical' | 'horizontal'",
    default: "'vertical'",
    description: 'Labels above each value, or in a column beside them.',
  },
  { name: 'divided', type: 'boolean', default: 'false', description: 'Lines between the items.' },
  {
    name: 'emptyText',
    type: 'string',
    default: "'\u2014'",
    description: "What an empty value (null, undefined, '') shows.",
  },
];

const apiItem: ApiRow[] = [
  { name: 'key', type: 'string', description: 'Key on data; also names the item-<key> slot.' },
  { name: 'label', type: 'string', description: 'The label.' },
  { name: 'value', type: 'unknown', description: 'The value; read from data[key] when left out.' },
  {
    name: 'type',
    type: "'string' | 'number' | 'date' | 'boolean' | 'select'",
    default: "'string'",
    description: 'Default formatting, as on a table column.',
  },
  {
    name: 'items, itemValue, itemLabel',
    type: 'unknown[], string | fn, string | fn',
    description: "Options for type: 'select'; the value shows as the matching label.",
  },
  {
    name: 'format',
    type: '(value, data) => string',
    description: 'Your own formatting.',
  },
  {
    name: 'span',
    type: 'number',
    default: '1',
    description: 'Columns the item spans, e.g. 2 for an address or notes.',
  },
  { name: 'hidden', type: 'boolean', default: 'false', description: 'Leave the item out.' },
];

const apiSlots: ApiRow[] = [
  {
    name: '#item-<key>',
    type: '{ value, formatted, item, data }',
    description: 'Replaces one value.',
  },
  { name: '#label-<key>', type: '{ item }', description: 'Replaces one label.' },
];

const apiCss: ApiRow[] = [
  {
    name: '--jt-description-list-label-width',
    type: 'length',
    default: '10rem',
    description: "Width of the label column with layout='horizontal'.",
  },
];
</script>
