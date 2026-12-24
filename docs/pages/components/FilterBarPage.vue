<template>
  <DocPage
    eyebrow="Data"
    title="Filter Bar"
    since="0.19.0"
    lead="A row of filters above a list, with saved filters."
  >
    <p>
      Describe the
      <code>filters</code>
      and bind one object with
      <code>v-model</code>
      . Filters that are empty are left out of it, so you can send it to your API as it is. Text
      filters wait for a pause in typing, or Enter. The bar only holds the values: filter the list
      yourself, or pass them on to a server-side
      <RouterLink to="/components/data-table">Data Table</RouterLink>
      .
    </p>
    <p>
      With
      <code>v-model:saved</code>
      , users can name a set of filters, apply it again and delete it. Saving under a name that
      exists replaces it. You store the list wherever you like.
    </p>
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Filters"
      description="Text, a select with several options, a date range and a checkbox."
    />
    <DocExample
      :component="Saved"
      :source="SavedSrc"
      title="Saved filters and your own field"
      description="The saved list is kept in localStorage. The #filter-minTotal slot adds a money field."
    />
    <h2>API</h2>
    <DocApiTable title="Props" :rows="api0" />
    <DocApiTable title="JtFilterField" :rows="api1" />
    <DocApiTable title="Events and slots" :rows="api2" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/filter-bar/Basic.vue';
import BasicSrc from '../../examples/filter-bar/Basic.vue?raw';
import Saved from '../../examples/filter-bar/Saved.vue';
import SavedSrc from '../../examples/filter-bar/Saved.vue?raw';

const api0: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'Record<string, any>',
    default: '{}',
    description: 'The filters that are set, by key. v-model.',
  },
  { name: 'filters', type: 'JtFilterField[]', description: 'The filters, in order. Required.' },
  {
    name: 'saved',
    type: 'JtSavedFilter[]',
    description:
      'Saved filters, as { name, values }. v-model:saved; the menu shows only when this is set.',
  },
  {
    name: 'debounce',
    type: 'number',
    default: '300',
    description: 'Pause in typing, in milliseconds, before a text filter updates the model.',
  },
  {
    name: 'density',
    type: "'comfortable' | 'compact'",
    default: "'compact'",
    description: 'Height of the fields.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Turns every filter off.' },
  {
    name: 'clearLabel',
    type: 'string',
    default: "'Clear'",
    description: 'Text of the button that clears every filter.',
  },
  {
    name: 'savedLabel',
    type: 'string',
    default: "'Saved filters'",
    description: 'Text of the menu button when no saved filter is in use.',
  },
  {
    name: 'saveLabel',
    type: 'string',
    default: "'Save these filters as'",
    description: 'Label of the name field.',
  },
  {
    name: 'namePlaceholder',
    type: 'string',
    default: "'Name'",
    description: 'Placeholder of the name field.',
  },
  {
    name: 'noSavedText',
    type: 'string',
    default: "'No saved filters yet'",
    description: 'Text of the empty menu.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Filters'",
    description: 'Accessible name of the bar.',
  },
];

const api1: ApiRow[] = [
  { name: 'key', type: 'string', description: 'Name of the filter in the model. Required.' },
  { name: 'label', type: 'string', description: 'Label of the field. Required.' },
  {
    name: 'type',
    type: "'text' | 'select' | 'date' | 'date-range' | 'boolean'",
    default: "'text'",
    description: 'The field to show.',
  },
  {
    name: 'items, itemValue, itemLabel',
    type: 'as in JtSelect',
    description: 'Options of a select.',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: 'A select takes several options; its value is an array.',
  },
  { name: 'placeholder', type: 'string', description: 'Placeholder of the field.' },
  { name: 'width', type: 'string', default: "'13rem'", description: 'Width of the field.' },
];

const api2: ApiRow[] = [
  { name: 'update:modelValue', type: '(values)', description: 'A filter changed.' },
  {
    name: 'update:saved',
    type: '(saved: JtSavedFilter[])',
    description: 'A filter was saved, replaced or deleted.',
  },
  {
    name: '#filter-<key>',
    type: '{ filter, value, update }',
    description: 'Your own field for one filter.',
  },
  {
    name: '#actions',
    type: '{ values, activeCount }',
    description: 'The end of the bar, e.g. an Export button.',
  },
];
</script>
