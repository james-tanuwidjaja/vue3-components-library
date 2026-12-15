<template>
  <DocPage
    eyebrow="Data"
    title="Action Menu"
    since="0.12.0"
    lead="A &#x22EE; button that opens a short list of actions, for row actions in tables and &ldquo;More&rdquo; buttons next to a form's main action."
  >
    <p>
      Give the actions as an
      <code>items</code>
      array, as
      <code>&lt;JtActionMenuItem&gt;</code>
      children, or both (children come after the items). Picking an action calls its
      <code>onSelect</code>
      , emits
      <code>select</code>
      with the action, closes the menu and puts focus back on the trigger. The menu works from the
      keyboard: arrow keys, Home and End move between actions, Enter picks one, Esc closes it.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="Icons, a divider, a disabled action and a danger action; size sm for dense rows."
    />
    <DocExample
      :component="RowActions"
      :source="RowActionsSrc"
      title="Row actions in a data table"
      description="Build the items per row: hidden leaves an action out, disabled shows it greyed. Delete asks with confirm.danger()."
    />
    <DocExample
      :component="ChildItems"
      :source="ChildItemsSrc"
      title="Children and a custom trigger"
      description="JtActionMenuItem children with v-if and rich content, behind your own &ldquo;More&rdquo; button. Bind the slot's attrs to it for its ARIA state."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events and slots" :rows="apiEvents" />
    <DocApiTable title="Action (JtActionMenuAction)" :rows="apiAction" />
    <DocApiTable title="JtActionMenuItem" :rows="apiItem" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/action-menu/Basic.vue';
import BasicSrc from '../../examples/action-menu/Basic.vue?raw';
import RowActions from '../../examples/action-menu/RowActions.vue';
import RowActionsSrc from '../../examples/action-menu/RowActions.vue?raw';
import ChildItems from '../../examples/action-menu/ChildItems.vue';
import ChildItemsSrc from '../../examples/action-menu/ChildItems.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'items',
    type: 'JtActionMenuAction[]',
    default: '[]',
    description: 'The actions. JtActionMenuItem children are listed after them.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'More actions'",
    description: 'Accessible name of the trigger and the menu, e.g. "Actions for SO-1001".',
  },
  {
    name: 'placement',
    type: "'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'",
    default: "'bottom-end'",
    description: 'Where the menu opens; it flips when there is no room.',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: 'Size of the built-in \u22ee button; sm for dense table rows.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Disable the trigger. It is also disabled when every action is hidden.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'select',
    type: '(action: JtActionMenuAction) => void',
    description:
      'An action was picked. For items, the same object you passed; for a child, its value, label, icon and color.',
  },
  {
    name: 'update:open',
    type: '(open: boolean) => void',
    description: 'The menu opened or closed.',
  },
  {
    name: '#trigger',
    type: 'slot { open, attrs }',
    description:
      'Replaces the \u22ee button. Bind attrs (aria-haspopup, aria-expanded) to your button.',
  },
  { name: '#item', type: 'slot { action }', description: 'Content of each items action.' },
  { name: '#default', type: 'slot', description: 'JtActionMenuItem children.' },
];

const apiAction: ApiRow[] = [
  {
    name: 'value',
    type: 'string | number',
    description: 'Identifies the action in select, e.g. "edit".',
  },
  { name: 'label', type: 'string', description: 'Text of the action.' },
  {
    name: 'icon',
    type: 'string | Component',
    description: 'A CSS class (icon font) or a component.',
  },
  { name: 'color', type: "'danger'", description: 'Red, for destructive actions.' },
  { name: 'disabled', type: 'boolean', description: "Shown but can't be picked." },
  { name: 'hidden', type: 'boolean', description: 'Left out, e.g. not allowed for this row.' },
  {
    name: 'divider',
    type: 'boolean',
    description: 'A separator line. Dividers left at an edge or doubled are dropped.',
  },
  {
    name: 'onSelect',
    type: '(action) => void',
    description: 'Called when the action is picked, before select.',
  },
];

const apiItem: ApiRow[] = [
  {
    name: 'value \u00b7 label \u00b7 icon \u00b7 color \u00b7 disabled \u00b7 divider',
    type: 'props',
    description: 'The same fields as an action.',
  },
  { name: 'click', type: '(event: MouseEvent) => void', description: 'The item was picked.' },
  { name: '#default \u00b7 #icon', type: 'slot', description: 'Replace the label or the icon.' },
];
</script>
