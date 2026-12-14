<template>
  <DocPage
    eyebrow="Selection controls"
    title="Checkbox Group"
    since="0.14.0"
    lead="Several checkboxes bound to one array value, with an optional Select all."
  >
    <p>
      It takes the same
      <code>items</code>
      ,
      <code>item-value</code>
      and
      <code>item-label</code>
      as the
      <RouterLink to="/components/radio-group">Radio Group</RouterLink>
      , and the value is an array of the checked items' values, in the order of the items. Values
      that aren't among the items are kept at the end. Values can be any type and are compared by
      content, so objects work too. In a
      <code>JtForm</code>
      , rules, reset and the dirty check work like any other field.
    </p>

    <DocExample :component="Basic" :source="BasicSrc" title="Basic usage" />
    <DocExample
      :component="SelectAll"
      :source="SelectAllSrc"
      title="Select all and validation"
      description="select-all adds a checkbox that checks or clears every option; it shows a dash when only some are checked. The rule asks for at least one."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Slots" :rows="apiSlots" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/checkbox-group/Basic.vue';
import BasicSrc from '../../examples/checkbox-group/Basic.vue?raw';
import SelectAll from '../../examples/checkbox-group/SelectAll.vue';
import SelectAllSrc from '../../examples/checkbox-group/SelectAll.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'unknown[]',
    default: '[]',
    description: 'Checked values, in the order of the items.',
  },
  { name: 'items', type: 'unknown[]', default: '[]', description: 'Option list.' },
  {
    name: 'itemValue',
    type: 'string | (item) => unknown',
    default: "'value'",
    description: "Key or getter for an item's value.",
  },
  {
    name: 'itemLabel',
    type: 'string | (item) => string',
    default: "'label'",
    description: "Key or getter for an item's label.",
  },
  { name: 'label', type: 'string', description: 'Label above the group.' },
  { name: 'hint', type: 'string', description: 'Help text below the group.' },
  {
    name: 'direction',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Layout direction.',
  },
  {
    name: 'selectAll',
    type: 'boolean',
    default: 'false',
    description: 'Add a Select all checkbox above the options.',
  },
  {
    name: 'selectAllLabel',
    type: 'string',
    default: "'Select all'",
    description: 'Text of the Select all checkbox.',
  },
  { name: 'name', type: 'string', description: 'Field name in a JtForm.' },
  { name: 'rules', type: 'ValidationRule[]', description: 'Validation rules for the array.' },
  { name: 'errorMessages', type: 'string', description: 'An error from outside, e.g. the server.' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Mark the label with *.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable every checkbox.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show a skeleton.' },
];

const apiSlots: ApiRow[] = [
  {
    name: '#option',
    type: '{ item, label, checked }',
    description: 'Renders an option label your way.',
  },
];
</script>
