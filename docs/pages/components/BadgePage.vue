<template>
  <DocPage
    eyebrow="Data"
    title="Badge"
    lead="A small count or label, on its own or on the corner of an icon or button."
  >
    <p>
      Without a default slot,
      <code>JtBadge</code>
      is an inline pill. With one, it floats over the corner of what you put inside. A
      <code>content</code>
      of
      <code>0</code>
      hides the badge unless
      <code>show-zero</code>
      is set.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Counts and text"
      description="Counts above max (default 99) show as 99+."
    />
    <DocExample
      :component="Overlay"
      :source="OverlaySrc"
      title="On an icon or button"
      description="label gives screen readers the meaning of the count; a dot has no text, so it needs one."
    />
    <DocExample
      :component="InTable"
      :source="InTableSrc"
      title="In a table"
      description="Counts colored by load, a New badge next to a name, and a status chip, all through cell slots."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Slots" :rows="apiSlots" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/badge/Basic.vue';
import BasicSrc from '../../examples/badge/Basic.vue?raw';
import Overlay from '../../examples/badge/Overlay.vue';
import OverlaySrc from '../../examples/badge/Overlay.vue?raw';
import InTable from '../../examples/badge/InTable.vue';
import InTableSrc from '../../examples/badge/InTable.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'content',
    type: 'string | number',
    description: "A count or a short text such as 'New'.",
  },
  { name: 'max', type: 'number', default: '99', description: 'Counts above it show as max+.' },
  { name: 'dot', type: 'boolean', default: 'false', description: 'A small dot with no text.' },
  {
    name: 'color',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'neutral'",
    default: "'primary'",
    description: 'Semantic color.',
  },
  {
    name: 'showZero',
    type: 'boolean',
    default: 'false',
    description: 'Show the badge when content is 0.',
  },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Size.' },
  {
    name: 'label',
    type: 'string',
    description:
      "Text for screen readers in place of the visible content, e.g. '3 unread messages'.",
  },
];

const apiSlots: ApiRow[] = [
  {
    name: '#default',
    type: 'slot',
    description: 'What the badge floats over. Leave it out for an inline badge.',
  },
];
</script>
