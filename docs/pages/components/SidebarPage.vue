<template>
  <DocPage
    eyebrow="Navigation"
    title="Sidebar"
    lead="The app shell's menu. Load it from your API, and add a search bar that filters the menu in the browser or asks your server."
  >
    <p>
      For the menu items and how the sidebar fits in the shell, see
      <RouterLink to="/guides/layout">Layout</RouterLink>
      .
    </p>

    <DocExample
      :component="RemoteMenu"
      :source="RemoteMenuSrc"
      title="Menu from the server"
      description="`load` runs on mount and whenever the function changes, with a skeleton while it runs and a retry when it fails. Items whose branch holds `currentPath` open once they arrive."
    />

    <DocExample
      :component="ClientSearch"
      :source="ClientSearchSrc"
      title="Search in the browser"
      description="`searchable` adds the search bar. `searchScope` picks the levels that match, `searchView` shows a pruned tree or a flat list with the parent path, `searchFilter` replaces the label match, and `searchable: false` on an item keeps it out of the results."
    />

    <DocExample
      :component="ServerSearch"
      :source="ServerSearchSrc"
      title="Search on the server"
      description="With `searchFn`, the sidebar calls your API after typing pauses (`searchDebounce`) and aborts requests that are no longer needed. Return the matches nested under their groups to keep the path."
    />

    <h2>Collapsed (rail)</h2>
    <p>
      In rail mode the search bar becomes an icon. Clicking it expands the sidebar and focuses the
      field: inside
      <code>JtLayout</code>
      it expands the layout; on its own it emits
      <code>update:collapsed</code>
      , so bind
      <code>v-model:collapsed</code>
      .
    </p>

    <h2>API</h2>
    <DocApiTable title="JtSidebar props" :rows="apiProps" />
    <DocApiTable title="JtSidebar events" :rows="apiEvents" />
    <DocApiTable title="JtSidebar slots" :rows="apiSlots" />
    <DocApiTable title="JtSidebar ref" :rows="apiExpose" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import RemoteMenu from '../../examples/sidebar/RemoteMenu.vue';
import RemoteMenuSrc from '../../examples/sidebar/RemoteMenu.vue?raw';
import ClientSearch from '../../examples/sidebar/ClientSearch.vue';
import ClientSearchSrc from '../../examples/sidebar/ClientSearch.vue?raw';
import ServerSearch from '../../examples/sidebar/ServerSearch.vue';
import ServerSearchSrc from '../../examples/sidebar/ServerSearch.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'items',
    type: 'JtMenuItem[]',
    default: '[]',
    description: 'Menu items. With `load`, shown until it resolves.',
  },
  {
    name: 'load',
    type: '({ signal }) => Promise<JtMenuItem[]>',
    description: 'Loads the menu on mount and whenever the function changes.',
  },
  { name: 'canAccess', type: '(item) => boolean', description: 'Filter items and children.' },
  {
    name: 'linkComponent',
    type: 'string | Component',
    default: "'a'",
    description: 'Component used for items with `to`.',
  },
  { name: 'currentPath', type: 'string', description: 'Marks the active item.' },
  {
    name: 'collapsed',
    type: 'boolean',
    description: 'Rail state when used outside JtLayout (v-model).',
  },
  {
    name: 'expandOnHover',
    type: 'boolean',
    default: 'false',
    description: 'Expand rail on mouse hover.',
  },
  {
    name: 'searchable',
    type: 'boolean',
    default: 'false',
    description: 'Show the search bar above the menu.',
  },
  {
    name: 'search',
    type: 'string',
    default: "''",
    description: 'The query (v-model:search). Also filters without the built-in search bar.',
  },
  {
    name: 'searchFn',
    type: '(query, { signal, scope }) => Promise<JtMenuItem[]>',
    description: 'Search on the server instead of filtering the items in the browser.',
  },
  {
    name: 'searchScope',
    type: "'all' | 'top' | 'children'",
    default: "'all'",
    description: 'Levels that match: all, top-level only, or only items inside a group.',
  },
  {
    name: 'searchFilter',
    type: '(item, query) => boolean',
    description: 'Client-side matcher. Defaults to a case-insensitive match on the label.',
  },
  {
    name: 'searchView',
    type: "'tree' | 'flat'",
    default: "'tree'",
    description: 'Pruned tree with opened groups, or a flat list with the parent path.',
  },
  {
    name: 'searchDebounce',
    type: 'number',
    default: '300',
    description: 'Milliseconds after typing before `searchFn` is called.',
  },
  {
    name: 'searchMinLength',
    type: 'number',
    default: '1',
    description: 'Shortest query that searches; shorter shows the full menu.',
  },
  {
    name: 'searchPlaceholder',
    type: 'string',
    default: "'Search menu'",
    description: 'Placeholder and label of the search field.',
  },
  {
    name: 'noResultsText',
    type: 'string',
    default: "'No results'",
    description: 'Shown when a search finds nothing.',
  },
  {
    name: 'errorText',
    type: 'string',
    default: '"Couldn\'t load the menu."',
    description: 'When `load` fails and there are no items.',
  },
  {
    name: 'searchErrorText',
    type: 'string',
    default: "'Search failed.'",
    description: 'When `searchFn` fails.',
  },
  {
    name: 'retryText',
    type: 'string',
    default: "'Retry'",
    description: 'Label of the retry button.',
  },
  {
    name: 'clearSearchText',
    type: 'string',
    default: "'Clear search'",
    description: 'Label of the clear button.',
  },
];

const apiEvents: ApiRow[] = [
  { name: 'select', type: '(item: JtMenuItem)', description: 'A leaf item was clicked.' },
  {
    name: 'loaded',
    type: '(items: JtMenuItem[])',
    description: '`load` resolved with these items.',
  },
  {
    name: 'error',
    type: "(error: unknown, source: 'load' | 'search')",
    description: '`load` or `searchFn` failed.',
  },
  { name: 'update:search', type: '(query: string)', description: 'The query changed.' },
  {
    name: 'update:collapsed',
    type: '(value: boolean)',
    description: 'The rail search button asks to expand (outside JtLayout).',
  },
];

const apiSlots: ApiRow[] = [
  { name: 'top / bottom', type: '\u2014', description: 'Content above and below the menu.' },
  { name: 'default', type: '\u2014', description: 'Replaces the whole menu area.' },
  { name: 'icon', type: '{ item }', description: 'Custom icon per item.' },
  {
    name: 'search',
    type: '{ query, setQuery, clear, searching }',
    description: 'Replaces the search bar.',
  },
  { name: 'loading', type: '\u2014', description: 'Replaces the skeleton.' },
  { name: 'empty', type: '{ query }', description: 'Replaces the no-results text.' },
  {
    name: 'error',
    type: "{ error, source: 'load' | 'search', retry }",
    description: 'Replaces the error message and retry button.',
  },
];

const apiExpose: ApiRow[] = [
  { name: 'reload()', type: 'Promise<void>', description: 'Run `load` again.' },
  {
    name: 'focusSearch()',
    type: 'Promise<void>',
    description: 'Focus the search bar, expanding the rail first.',
  },
  { name: 'clearSearch()', type: 'void', description: 'Clear the query.' },
];
</script>
