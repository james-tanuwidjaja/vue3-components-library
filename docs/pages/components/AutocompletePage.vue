<template>
  <DocPage
    eyebrow="Form inputs"
    title="Autocomplete"
    since="0.14.0"
    lead="Search as you type, with options loaded from your API, for picking a person, customer or product from a long list."
  >
    <p>
      Pass a
      <code>search</code>
      function that takes the query and returns a promise of items. The component waits
      <code>debounce</code>
      ms after the last key (300 by default), shows a spinner, aborts the previous request through
      the
      <code>signal</code>
      it passes, ignores answers that arrive out of order, and shows Try again when a search fails.
      For a short list you already have, pass
      <code>items</code>
      instead and it filters them as you type.
    </p>
    <p>
      Like
      <RouterLink to="/components/select">Select</RouterLink>
      , the model holds the item's value (see
      <code>item-value</code>
      ), or the whole item with
      <code>return-object</code>
      . With values, pass
      <code>initial-items</code>
      on edit pages so the current value's label shows before anything is searched; items that were
      loaded or picked are remembered too.
    </p>

    <DocExample
      :component="Remote"
      :source="RemoteSrc"
      title="Search your API"
      description="The search function gets the query and an AbortSignal for fetch. The model holds the id, and the option slot shows more than the name."
    />
    <DocExample
      :component="Multiple"
      :source="MultipleSrc"
      title="Multiple, with whole items"
      description="multiple makes the model an array shown as chips; Backspace in an empty input removes the last one. return-object keeps whole items."
    />
    <DocExample
      :component="SearchEvent"
      :source="SearchEventSrc"
      title="Loading results yourself"
      description="Without a search function it emits search (after the debounce) for you to load results into items. Set no-filter so it shows them as they are, and searching while you load."
    />

    <p>
      Without a visible
      <code>label</code>
      , name the field with
      <code>aria-label</code>
      : it goes to the field's control, not its wrapper (see
      <router-link to="/components/select">Select</router-link>
      ).
    </p>
    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events and slots" :rows="apiEvents" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Remote from '../../examples/autocomplete/Remote.vue';
import RemoteSrc from '../../examples/autocomplete/Remote.vue?raw';
import Multiple from '../../examples/autocomplete/Multiple.vue';
import MultipleSrc from '../../examples/autocomplete/Multiple.vue?raw';
import SearchEvent from '../../examples/autocomplete/SearchEvent.vue';
import SearchEventSrc from '../../examples/autocomplete/SearchEvent.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'unknown',
    description: "The item's value, or the whole item with returnObject; an array with multiple.",
  },
  {
    name: 'search',
    type: '(query, { signal }) => Promise<unknown[]>',
    description: 'Loads options for the query. Debounced; older searches are aborted.',
  },
  {
    name: 'items',
    type: 'unknown[]',
    default: '[]',
    description: 'Options to filter as you type, or the results you load with the search event.',
  },
  {
    name: 'initialItems',
    type: 'unknown[]',
    default: '[]',
    description: 'Items for the current value, so its label shows before any search.',
  },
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
  {
    name: 'returnObject',
    type: 'boolean',
    default: 'false',
    description: 'Make the model the whole item instead of its value.',
  },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Pick several, as chips.' },
  {
    name: 'noFilter',
    type: 'boolean',
    default: 'false',
    description: 'Show items as they are, for results you filter yourself.',
  },
  {
    name: 'searching',
    type: 'boolean',
    default: 'false',
    description: 'Show the spinner while your search event handler loads.',
  },
  {
    name: 'debounce',
    type: 'number',
    default: '300',
    description: 'Milliseconds after the last key before searching.',
  },
  {
    name: 'minChars',
    type: 'number',
    default: '1 when searching, else 0',
    description: 'Characters needed before options show.',
  },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button.' },
  { name: 'noDataText', type: 'string', default: "'No results'", description: '' },
  { name: 'searchingText', type: 'string', default: "'Searching\u2026'", description: '' },
  {
    name: 'errorText',
    type: 'string',
    default: '"Couldn\'t load results."',
    description: 'Shown when search fails.',
  },
  { name: 'retryText', type: 'string', default: "'Try again'", description: '' },
  { name: 'rules', type: 'ValidationRule[]', description: 'Validation rules.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show a skeleton.' },
  {
    name: 'label, placeholder, hint, name, required, disabled, density, errorMessages',
    type: '',
    description: 'As on the other fields.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'search',
    type: '(query: string)',
    description: 'The query after the debounce, when there is no search prop.',
  },
  { name: '#option', type: '{ item, label }', description: 'Renders an option.' },
  { name: '#no-data', type: '{ query }', description: 'Shown when nothing matches.' },
  { name: '#error', type: '{ retry }', description: 'Replaces the error text and button.' },
];
</script>
