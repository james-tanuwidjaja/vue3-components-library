<template>
  <DocPage
    eyebrow="Data"
    title="Sortable List"
    since="0.18.0"
    lead="A list of cards you put in order by dragging, for priorities, steps and anything else where the order is the data."
  >
    <p>
      Bind the items with
      <code>v-model</code>
      . Drag a card by its grip with a mouse, a pen or a finger; the other cards make room as you
      move. With the keyboard, Tab to a grip, press Space to pick the card up, the arrow keys (or
      Home and End) to move it, Space to drop it and Escape to put it back. Screen readers hear each
      step. The new order is emitted once, on drop, with a
      <code>move</code>
      event that says where the item went.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Approval steps"
      description="The #item slot draws each card; it gets the item and its index."
    />
    <DocExample
      :component="WholeCard"
      :source="WholeCardSrc"
      title="The whole card as the handle"
      description='With :handle="false" you drag the card anywhere and it takes focus itself. Buttons, links and fields inside it keep working.'
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events and slots" :rows="apiEvents" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/sortable-list/Basic.vue';
import BasicSrc from '../../examples/sortable-list/Basic.vue?raw';
import WholeCard from '../../examples/sortable-list/WholeCard.vue';
import WholeCardSrc from '../../examples/sortable-list/WholeCard.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'any[]',
    default: '[]',
    description: 'The items, in order. v-model.',
  },
  {
    name: 'itemKey',
    type: 'string | (item) => string | number',
    default: "'id'",
    description: 'Gives each item a stable key. Plain strings or numbers are their own key.',
  },
  {
    name: 'itemTitle',
    type: 'string | (item) => string',
    default: "'title'",
    description:
      'The card text without an #item slot, also used in the grip label and announcements.',
  },
  {
    name: 'handle',
    type: 'boolean',
    default: 'true',
    description: 'Drag by the grip button. false makes the whole card the handle.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Turns dragging and keyboard moves off.',
  },
  { name: 'label', type: 'string', description: 'Accessible name of the list.' },
  {
    name: 'handleLabel',
    type: 'string',
    default: "'Move'",
    description: 'First word of each grip\'s label, as in "Move Finance review, 3 of 5".',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'update:modelValue',
    type: '(items: any[])',
    description: 'The new order, once per drop.',
  },
  {
    name: 'move',
    type: '({ item, from, to })',
    description: 'Once per drop at a new place, with the old and new positions from 0.',
  },
  { name: '#item', type: '{ item, index, dragging }', description: 'The inside of each card.' },
];
</script>
