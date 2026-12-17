<template>
  <DocPage
    eyebrow="Data"
    title="Kanban"
    since="0.18.0"
    lead="A board of columns with cards you drag from one column to another, such as tasks by status or orders by stage."
  >
    <p>
      Pass all cards as one flat array with
      <code>v-model</code>
      , the way rows come from your API, and the
      <code>columns</code>
      . Each card goes in the column whose
      <code>value</code>
      its
      <code>item-column</code>
      field holds, in the array's order. That field is
      <code>status</code>
      unless you set
      <code>item-column</code>
      . Dropping a card emits the updated array once, with the card's column field changed, and a
      <code>move</code>
      event with
      <code>{ item, from, to, index }</code>
      : the moment to save that one row.
    </p>
    <p>
      Cards move with a mouse, a pen or a finger: press and move a few pixels and the card follows
      the pointer, with a line where it will land. A short press is still a click. With the
      keyboard, focus a card and press Space to pick it up, the arrow keys to move it (left and
      right between columns, up and down inside one), Space to drop it and Escape to put it back.
      Every step is announced to screen readers.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Sprint board"
      description="The #card slot draws each card from your data. A column's limit shows as count/limit in its header and turns red when the column holds more."
    />
    <DocExample
      :component="Rules"
      :source="RulesSrc"
      title="Rules for moves, and your own fields"
      description="item-column and item-title name your fields. can-move decides which columns accept a card: here shipped orders stay put and nothing skips a stage. #column-footer adds a button under a column."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events and slots" :rows="apiEvents" />
    <DocApiTable title="JtKanbanColumn" :rows="apiColumn" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/kanban/Basic.vue';
import BasicSrc from '../../examples/kanban/Basic.vue?raw';
import Rules from '../../examples/kanban/Rules.vue';
import RulesSrc from '../../examples/kanban/Rules.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'any[]',
    default: '[]',
    description: 'All cards, as one flat array. v-model.',
  },
  {
    name: 'columns',
    type: 'JtKanbanColumn[]',
    description: 'The columns, left to right. Required.',
  },
  {
    name: 'itemColumn',
    type: 'string',
    default: "'status'",
    description: "Field of each item that holds its column's value.",
  },
  {
    name: 'itemKey',
    type: 'string | (item) => string | number',
    default: "'id'",
    description: 'Gives each item a stable key.',
  },
  {
    name: 'itemTitle',
    type: 'string | (item) => string',
    default: "'title'",
    description: 'The card text without a #card slot, also announced while moving.',
  },
  {
    name: 'canMove',
    type: '(item, from, to) => boolean',
    description:
      'Whether a card may go from one column to another. Columns it rules out are skipped.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Turns dragging and keyboard moves off.',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'No cards'",
    description: 'Text in an empty column.',
  },
  { name: 'label', type: 'string', description: 'Accessible name of the board.' },
];

const apiEvents: ApiRow[] = [
  {
    name: 'update:modelValue',
    type: '(items: any[])',
    description: 'Once per drop: the array with the card moved and its column field set.',
  },
  {
    name: 'move',
    type: '({ item, from, to, index })',
    description:
      'Once per drop to a new place: the card, the column values it left and joined, and its position there.',
  },
  {
    name: '#card',
    type: '{ item, column, index, dragging }',
    description: 'The inside of each card.',
  },
  {
    name: '#column-header',
    type: '{ column, items, count }',
    description: 'Replaces a column header (dot, title, count and limit).',
  },
  {
    name: '#column-footer',
    type: '{ column, items }',
    description: 'Under the cards of each column.',
  },
  { name: '#empty', type: '{ column }', description: 'Replaces the empty text.' },
];

const apiColumn: ApiRow[] = [
  {
    name: 'value',
    type: 'string | number',
    description: "The item-column value of this column's cards.",
  },
  { name: 'title', type: 'string', description: 'Heading of the column.' },
  {
    name: 'limit',
    type: 'number',
    description:
      'Work-in-progress limit: shows count/limit, red when over. Cards can still be dropped.',
  },
  { name: 'color', type: 'string', description: 'Dot color: a theme color name or any CSS color.' },
];
</script>
