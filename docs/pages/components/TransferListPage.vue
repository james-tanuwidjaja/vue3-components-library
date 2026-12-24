<template>
  <DocPage
    eyebrow="Selection controls"
    title="Transfer List"
    since="0.19.0"
    lead="Move items between two lists, such as giving permissions or picking a team."
  >
    <p>
      Pass every item once, as
      <code>items</code>
      ;
      <code>v-model</code>
      holds the values in the right list, in the order they were moved. Tick items and use the
      buttons between the lists, or double-click one. It is a form field:
      <code>rules</code>
      ,
      <code>name</code>
      and
      <code>required</code>
      work as in the other fields. For a short list of options,
      <RouterLink to="/components/checkbox-group">Checkbox Group</RouterLink>
      is simpler.
    </p>
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Give access"
      description="searchable adds a search to each list. A disabled item stays where it is."
    />
    <DocExample
      :component="InForm"
      :source="InFormSrc"
      title="In a form"
      description="Validation rules on the picked values, and the #item slot."
    />
    <h2>API</h2>
    <DocApiTable title="Props" :rows="api0" />
    <DocApiTable title="Events and slots" :rows="api1" />
    <DocApiTable title="CSS variables" :rows="api2" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/transfer-list/Basic.vue';
import BasicSrc from '../../examples/transfer-list/Basic.vue?raw';
import InForm from '../../examples/transfer-list/InForm.vue';
import InFormSrc from '../../examples/transfer-list/InForm.vue?raw';

const api0: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'any[]',
    default: '[]',
    description: 'Values of the items in the right list. v-model.',
  },
  { name: 'items', type: 'any[]', default: '[]', description: 'All items, of both lists.' },
  {
    name: 'itemValue',
    type: 'string | (item) => any',
    default: "'value'",
    description: 'The value of an item.',
  },
  {
    name: 'itemLabel',
    type: 'string | (item) => string',
    default: "'label'",
    description: 'The text of an item.',
  },
  {
    name: 'itemDisabled',
    type: 'string | (item) => boolean',
    default: "'disabled'",
    description: "Marks an item that can't be moved.",
  },
  {
    name: 'sourceTitle',
    type: 'string',
    default: "'Available'",
    description: 'Heading of the left list.',
  },
  {
    name: 'targetTitle',
    type: 'string',
    default: "'Selected'",
    description: 'Heading of the right list.',
  },
  {
    name: 'searchable',
    type: 'boolean',
    default: 'false',
    description: 'Adds a search field to each list.',
  },
  {
    name: 'searchPlaceholder',
    type: 'string',
    default: "'Search'",
    description: 'Placeholder of the search fields.',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'Nothing here'",
    description: 'Text of an empty list.',
  },
  {
    name: 'noResultsText',
    type: 'string',
    default: "'No matches'",
    description: 'Text when a search finds nothing.',
  },
  {
    name: 'label, hint, name, rules, errorMessages, required, loading, disabled',
    type: '',
    description: 'As in the other form fields.',
  },
];

const api1: ApiRow[] = [
  { name: 'update:modelValue', type: '(values: any[])', description: 'Items were moved.' },
  {
    name: '#item',
    type: '{ item, label, side }',
    description: "The text of an item; side is 'source' or 'target'.",
  },
  {
    name: '#empty',
    type: '{ side, search }',
    description: 'Replaces the text of a list with nothing to show.',
  },
];

const api2: ApiRow[] = [
  {
    name: '--jt-transfer-height',
    type: 'length',
    default: '18rem',
    description: 'Height of the lists.',
  },
];
</script>
