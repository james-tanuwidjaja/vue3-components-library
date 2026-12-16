<template>
  <DocPage
    eyebrow="Layout"
    title="Action Bar"
    since="0.12.0"
    lead="A row of buttons such as Save and Cancel that stays at the bottom of the screen while you scroll a long form."
  >
    <p>
      Put it at the end of a form or card. While its parent is on screen it sticks to the bottom of
      the nearest scroll area (in
      <RouterLink to="/guides/layout">JtLayout</RouterLink>
      , the main area); once you scroll past the end of the parent it stays there. It never covers
      content outside its parent. A parent with
      <code>overflow: hidden</code>
      stops it from sticking. For Back and Next in
      <RouterLink to="/components/tabs">JtTabs</RouterLink>
      use its
      <code>sticky-actions</code>
      prop.
    </p>

    <DocExample
      :component="StickyForm"
      :source="StickyFormSrc"
      title="A long form"
      description="Scroll the box: Save and Cancel stay in view until the form ends. align between puts a status on the left."
    />

    <h2>In a card without padding</h2>
    <p>
      In a
      <RouterLink to="/components/card">JtCard</RouterLink>
      with
      <code>padding="none"</code>
      , such as a card holding a table, the bar takes the card's edge padding on the sides, like the
      card's header and footer, instead of touching its borders. Put it directly in the card.
    </p>

    <DocExample
      :component="TableCard"
      :source="TableCardSrc"
      title="Under a table"
      since="0.16.1"
      description="A padding-none card with a table and an action bar."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Slots" :rows="apiSlots" />
    <DocApiTable title="CSS variables" :rows="apiCss" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import StickyForm from '../../examples/action-bar/StickyForm.vue';
import StickyFormSrc from '../../examples/action-bar/StickyForm.vue?raw';
import TableCard from '../../examples/action-bar/TableCard.vue';
import TableCardSrc from '../../examples/action-bar/TableCard.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'sticky',
    type: 'boolean',
    default: 'true',
    description: 'Stick to the bottom of the scroll area while the parent is on screen.',
  },
  {
    name: 'align',
    type: "'start' | 'end' | 'between'",
    default: "'end'",
    description: 'Where the buttons go; between spreads them across the bar.',
  },
  {
    name: 'label',
    type: 'string',
    description: 'Accessible name; the bar is announced as a group, e.g. "Form actions".',
  },
];

const apiSlots: ApiRow[] = [{ name: '#default', type: 'slot', description: 'The buttons.' }];

const apiCss: ApiRow[] = [
  {
    name: '--jt-action-bar-sticky-bottom',
    type: 'length',
    default: '0px',
    description:
      'Gap between the stuck bar and the bottom of the scroll area, e.g. above a footer.',
  },
];
</script>
