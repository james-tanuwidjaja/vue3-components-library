<template>
  <DocPage
    eyebrow="Layout"
    title="Page Header"
    since="0.12.0"
    lead="The top of a page: breadcrumbs, a back link, the title and the page's main actions."
  >
    <p>
      Breadcrumbs sit on a small line above; the back arrow, title and actions share one row, and
      the actions wrap under the title on narrow screens. Links with
      <code>to</code>
      render through
      <code>link-component</code>
      (pass
      <code>RouterLink</code>
      ), the same way as
      <RouterLink to="/components/sidebar">JtSidebar</RouterLink>
      . The back arrow shows when
      <code>back-to</code>
      is set or you listen to
      <code>@back</code>
      .
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Breadcrumbs, back link and actions"
      description="A detail page with a status in the subtitle, and a form page that handles back itself."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events" :rows="apiEvents" />
    <DocApiTable title="Slots" :rows="apiSlots" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/page-header/Basic.vue';
import BasicSrc from '../../examples/page-header/Basic.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'title', type: 'string', description: "The page's title, rendered as its h1." },
  { name: 'subtitle', type: 'string', description: "A line below the title, e.g. a record's id." },
  {
    name: 'breadcrumbs',
    type: '{ label, to?, href? }[]',
    default: '[]',
    description: 'Links above the title. The last one is the current page and is not a link.',
  },
  {
    name: 'backTo',
    type: 'string | object',
    description: 'Where the back arrow goes: a router target (through link-component) or a URL.',
  },
  {
    name: 'backLabel',
    type: 'string',
    default: "'Back'",
    description: 'Accessible name and tooltip of the back arrow.',
  },
  {
    name: 'breadcrumbsLabel',
    type: 'string',
    default: "'Breadcrumb'",
    description: 'Accessible name of the breadcrumb navigation.',
  },
  {
    name: 'linkComponent',
    type: 'string | Component',
    default: "'a'",
    description: 'Component for links that have to, e.g. RouterLink.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'back',
    type: '(event: MouseEvent)',
    description: 'The back arrow was clicked. Listening to it shows the arrow without back-to.',
  },
];

const apiSlots: ApiRow[] = [
  { name: '#breadcrumbs', type: '{ items }', description: 'Replaces the breadcrumb list.' },
  { name: '#back', type: 'slot', description: 'Replaces the back arrow.' },
  { name: '#title', type: 'slot', description: 'Replaces the title text inside the h1.' },
  { name: '#subtitle', type: 'slot', description: 'Replaces the subtitle.' },
  { name: '#actions', type: 'slot', description: 'Buttons on the right of the title row.' },
];
</script>
