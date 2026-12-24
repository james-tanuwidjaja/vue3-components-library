<template>
  <DocPage
    eyebrow="Data"
    title="Tree View"
    since="0.19.0"
    lead="Nested, expandable lists for hierarchies such as departments, categories or locations."
  >
    <p>
      Pass the top-level nodes as
      <code>items</code>
      ; each holds its own nodes in
      <code>children</code>
      .
      <code>item-key</code>
      ,
      <code>item-label</code>
      and
      <code>item-children</code>
      read other field names. With
      <code>selection-mode="single"</code>
      the model is one key. With
      <code>"multiple"</code>
      each node has a checkbox and the model lists the checked
      <strong>leaves</strong>
      , the nodes without children: a parent is checked when all its leaves are, and half checked
      when some are.
    </p>
    <p>
      Keyboard: the up and down arrows move, right opens a node or goes into it, left closes it or
      goes to its parent, Home and End jump, a letter goes to the next node that starts with it, and
      Enter or Space selects.
    </p>
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Select one node"
      description="search shows the matches with the parents that lead to them. The #append slot adds a count."
    />
    <DocExample
      :component="Checkboxes"
      :source="CheckboxesSrc"
      title="Checkboxes"
      description="Checking a parent checks its leaves, except disabled ones. The model holds only leaves."
    />
    <h2>API</h2>
    <DocApiTable title="Props" :rows="api0" />
    <DocApiTable title="Events and slots" :rows="api1" />
    <DocApiTable title="Methods" :rows="api2" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/tree-view/Basic.vue';
import BasicSrc from '../../examples/tree-view/Basic.vue?raw';
import Checkboxes from '../../examples/tree-view/Checkboxes.vue';
import CheckboxesSrc from '../../examples/tree-view/Checkboxes.vue?raw';

const api0: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'key | key[] | null',
    description: 'The selected key (single) or the keys of the checked leaves (multiple). v-model.',
  },
  { name: 'items', type: 'any[]', default: '[]', description: 'The top-level nodes.' },
  {
    name: 'itemKey',
    type: 'string | (item) => string | number',
    default: "'id'",
    description: 'Gives each node a key that is unique in the tree.',
  },
  {
    name: 'itemLabel',
    type: 'string | (item) => string',
    default: "'label'",
    description: 'The text of a node.',
  },
  {
    name: 'itemChildren',
    type: 'string',
    default: "'children'",
    description: 'Field that holds the nodes under a node.',
  },
  {
    name: 'itemDisabled',
    type: 'string | (item) => boolean',
    default: "'disabled'",
    description: "Marks a node that can't be selected, with everything under it.",
  },
  {
    name: 'selectionMode',
    type: "'none' | 'single' | 'multiple'",
    default: "'none'",
    description: 'What a click on a node selects. With none it opens or closes the node.',
  },
  {
    name: 'expanded',
    type: 'key[]',
    description:
      'Keys of the open nodes. v-model:expanded; leave it out to let the tree keep them.',
  },
  {
    name: 'defaultExpandAll',
    type: 'boolean',
    default: 'false',
    description: "Start with every node open, when expanded isn't set.",
  },
  {
    name: 'search',
    type: 'string',
    default: "''",
    description: 'Shows only nodes whose text contains this, with their parents.',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'Nothing to show'",
    description: 'Text when there is nothing to show.',
  },
  { name: 'label', type: 'string', description: 'Accessible name of the tree.' },
];

const api1: ApiRow[] = [
  { name: 'update:modelValue', type: '(value)', description: 'The selection changed.' },
  { name: 'update:expanded', type: '(keys)', description: 'A node was opened or closed.' },
  {
    name: 'node-click',
    type: '(item)',
    description: 'A node was clicked, or activated with Enter or Space.',
  },
  {
    name: '#item',
    type: '{ item, label, level, expanded, selected, hasChildren }',
    description: 'The text of a node.',
  },
  {
    name: '#append',
    type: '{ item, level }',
    description:
      "The end of a row, e.g. a count or an action menu. Clicks in it don't select the node.",
  },
  { name: '#empty', type: '{ search }', description: 'Replaces the empty text.' },
];

const api2: ApiRow[] = [
  { name: 'expandAll()', type: '() => void', description: 'Opens every node.' },
  { name: 'collapseAll()', type: '() => void', description: 'Closes every node.' },
];
</script>
