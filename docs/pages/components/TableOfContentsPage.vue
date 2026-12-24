<template>
  <DocPage
    eyebrow="Navigation"
    title="Table of Contents"
    since="0.19.0"
    lead="Links to the sections of a long page, with the one in view marked."
  >
    <p>
      Point
      <code>container</code>
      at the element with your content, as an element or a CSS selector: its
      <code>h2</code>
      and
      <code>h3</code>
      headings become the list, which follows the content when it changes. A heading without an
      <code>id</code>
      gets one from its text, and
      <code>data-toc-label</code>
      on a heading sets another text for the list. Or pass
      <code>items</code>
      yourself, such as the sections of a long form.
    </p>
    <p>
      It works with the page's own scroll and inside a scroll area such as
      <RouterLink to="/guides/layout">JtLayout</RouterLink>
      . The "On this page" list of this site is this component. To keep it in view, put it in a
      column with
      <code>position: sticky</code>
      .
    </p>
    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Sections of a settings page"
      description="The list comes from the headings, and follows the scrolling."
    />
    <h2>API</h2>
    <DocApiTable title="Props" :rows="api0" />
    <DocApiTable title="Events and slots" :rows="api1" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/table-of-contents/Basic.vue';
import BasicSrc from '../../examples/table-of-contents/Basic.vue?raw';

const api0: ApiRow[] = [
  {
    name: 'container',
    type: 'HTMLElement | string | null',
    description: 'Where to read the headings from: an element or a CSS selector.',
  },
  {
    name: 'headings',
    type: 'string',
    default: "'h2, h3'",
    description: 'CSS selector of the headings to list.',
  },
  {
    name: 'items',
    type: 'JtTocItem[]',
    description: 'Your own links, as { id, label, level }, instead of the headings.',
  },
  {
    name: 'offset',
    type: 'number',
    default: '96',
    description:
      'Distance in pixels from the top of the scroll area at which a section counts as reached.',
  },
  {
    name: 'updateHash',
    type: 'boolean',
    default: 'true',
    description: 'Put the #id in the address bar on a click, without a history entry.',
  },
  { name: 'title', type: 'string', default: "'On this page'", description: 'Heading of the list.' },
];

const api1: ApiRow[] = [
  {
    name: 'update:active',
    type: '(id: string | null)',
    description: 'Another section is in view.',
  },
  { name: '#title', type: '', description: 'Replaces the heading.' },
  { name: '#item', type: '{ item, active }', description: 'The text of a link.' },
];
</script>
