<template>
  <DocPage
    eyebrow="Layout"
    title="Card"
    since="0.12.0"
    lead="A surface with a title, actions and a body. Use it for one piece of a page, and to split a long form into sections that can fold away."
  >
    <DocExample
      :component="Variants"
      :source="VariantsSrc"
      title="Variants"
      description="outlined (default), elevated and flat, with a subtitle, an actions slot in the header and a footer."
    />
    <DocExample
      :component="FormSections"
      :source="FormSectionsSrc"
      title="Form sections"
      description="Cards inside one JtForm. A collapsible card keeps its fields mounted, so submitting still validates a folded section; padding none lets a list reach the card's edges."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events" :rows="apiEvents" />
    <DocApiTable title="Slots" :rows="apiSlots" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Variants from '../../examples/card/Variants.vue';
import VariantsSrc from '../../examples/card/Variants.vue?raw';
import FormSections from '../../examples/card/FormSections.vue';
import FormSectionsSrc from '../../examples/card/FormSections.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'title', type: 'string', description: 'Heading of the card or section.' },
  { name: 'subtitle', type: 'string', description: 'A line below the title.' },
  {
    name: 'variant',
    type: "'outlined' | 'elevated' | 'flat'",
    default: "'outlined'",
    description: 'A border, a shadow, or neither.',
  },
  {
    name: 'padding',
    type: "'none' | 'sm' | 'md'",
    default: "'md'",
    description:
      'Inner spacing. none lets a table or list reach the edges; the header and footer keep some.',
  },
  {
    name: 'collapsible',
    type: 'boolean',
    default: 'false',
    description:
      'The header becomes a button that folds the body and footer away. Fields inside stay mounted.',
  },
  {
    name: 'open',
    type: 'boolean',
    default: 'true',
    description: 'Whether a collapsible card is open (v-model:open).',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'update:open',
    type: '(open: boolean)',
    description: 'A collapsible card was opened or closed from its header.',
  },
];

const apiSlots: ApiRow[] = [
  { name: '#default', type: 'slot', description: 'The body.' },
  { name: '#title', type: 'slot', description: 'Replaces the title.' },
  { name: '#subtitle', type: 'slot', description: 'Replaces the subtitle.' },
  {
    name: '#header',
    type: 'slot',
    description: 'Replaces the title, subtitle and fold button; the actions stay.',
  },
  {
    name: '#actions',
    type: '{ open }',
    description: 'Buttons or a JtActionMenu on the right of the header.',
  },
  { name: '#footer', type: 'slot', description: 'A row under the body, e.g. Save and Cancel.' },
];
</script>
