<template>
  <DocPage
    eyebrow="Navigation"
    title="Pagination"
    since="0.14.0"
    lead="Page buttons, a range line and a page size picker for lists you page yourself, such as results loaded from your API."
  >
    <p>
      Bind the current page with
      <code>v-model:page</code>
      and pass the
      <code>total</code>
      number of items. The buttons are the same as in the
      <RouterLink to="/components/data-table">Data Table</RouterLink>
      footer: First, Last, and the pages around the current one. A page past the end shows the last
      page.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="With and without the range line."
    />
    <DocExample
      :component="ServerSide"
      :source="ServerSideSrc"
      title="Loading pages from your API"
      description="page-size-options adds a Per page picker; bind it with v-model:page-size. The change event fires once for any page or page size change, with both values. A new page size keeps the first item of the page in view."
    />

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

import Basic from '../../examples/pagination/Basic.vue';
import BasicSrc from '../../examples/pagination/Basic.vue?raw';
import ServerSide from '../../examples/pagination/ServerSide.vue';
import ServerSideSrc from '../../examples/pagination/ServerSide.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'page',
    type: 'number',
    default: '1',
    description: 'Current page, from 1. v-model:page.',
  },
  { name: 'total', type: 'number', description: 'Number of items across all pages. Required.' },
  {
    name: 'pageSize',
    type: 'number',
    default: '10',
    description: 'Items per page. v-model:page-size.',
  },
  {
    name: 'pageSizeOptions',
    type: 'number[]',
    description: 'Choices for the Per page picker. Without them the picker is hidden.',
  },
  {
    name: 'pageSizeLabel',
    type: 'string',
    default: "'Per page'",
    description: 'Text in front of the picker.',
  },
  {
    name: 'showRange',
    type: 'boolean',
    default: 'true',
    description: 'Show the "1\u201310 of 250" line.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable every control.' },
  {
    name: 'label',
    type: 'string',
    default: "'Pagination'",
    description: 'Accessible name of the navigation landmark.',
  },
];

const apiEvents: ApiRow[] = [
  { name: 'update:page', type: '(page: number)', description: 'A page was picked.' },
  { name: 'update:pageSize', type: '(pageSize: number)', description: 'A page size was picked.' },
  {
    name: 'change',
    type: '({ page, pageSize })',
    description: 'Once for every page or page size change: the moment to load from your API.',
  },
  {
    name: '#range',
    type: '{ start, end, total }',
    description: 'Replaces the "1\u201310 of 250" text.',
  },
];
</script>
