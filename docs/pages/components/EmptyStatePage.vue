<template>
  <DocPage
    eyebrow="Feedback"
    title="Empty State"
    since="0.12.0"
    lead="What to show when a list, table or search has nothing to show, with a way forward such as Create, Clear filters or Try again."
  >
    <p>
      <code>type</code>
      picks the built-in icon:
      <code>empty</code>
      for a list with nothing in it yet,
      <code>search</code>
      for a search or filter with no results, and
      <code>error</code>
      for data that failed to load. In
      <RouterLink to="/components/data-table">JtDataTable</RouterLink>
      and
      <RouterLink to="/components/smart-table">JtSmartTable</RouterLink>
      put it in the
      <code>#empty</code>
      slot; its
      <code>filtered</code>
      prop tells &ldquo;no data&rdquo; from &ldquo;no results&rdquo;.
    </p>

    <DocExample
      :component="Types"
      :source="TypesSrc"
      title="Types"
      description="empty (default), search and error, each with an optional action."
    />
    <DocExample
      :component="InTable"
      :source="InTableSrc"
      title="In a data table"
      description="The #empty slot keeps the header and filters on screen. filtered is true when rows exist but the filters hide them all; clearFilters() clears them."
    />
    <DocExample
      :component="FormList"
      :source="FormListSrc"
      title="An empty list in a form"
      description="size sm with your own icon in the icon slot, for a repeatable section with no entries yet."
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

import Types from '../../examples/empty-state/Types.vue';
import TypesSrc from '../../examples/empty-state/Types.vue?raw';
import InTable from '../../examples/empty-state/InTable.vue';
import InTableSrc from '../../examples/empty-state/InTable.vue?raw';
import FormList from '../../examples/empty-state/FormList.vue';
import FormListSrc from '../../examples/empty-state/FormList.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'type',
    type: "'empty' | 'search' | 'error'",
    default: "'empty'",
    description: 'Picks the built-in icon: tray, magnifier or warning sign.',
  },
  { name: 'title', type: 'string', description: 'Heading, e.g. "No customers yet".' },
  { name: 'description', type: 'string', description: 'A line of help below the title.' },
  { name: 'icon', type: 'boolean', default: 'true', description: 'Show the built-in icon.' },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: 'md for a page or card, sm for a table body or a small panel.',
  },
];

const apiSlots: ApiRow[] = [
  { name: '#default', type: 'slot', description: 'Replaces the description.' },
  { name: '#title', type: 'slot', description: 'Replaces the title.' },
  { name: '#icon', type: 'slot', description: 'Replaces the icon.' },
  { name: '#actions', type: 'slot', description: 'Buttons below the text.' },
];
</script>
