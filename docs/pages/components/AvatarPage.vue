<template>
  <DocPage
    eyebrow="Data"
    title="Avatar"
    since="0.13.0"
    lead="A picture or initials for a person, alone or in a group."
  >
    <p>
      <code>JtAvatar</code>
      shows the picture in
      <code>src</code>
      , or the initials of
      <code>name</code>
      when there is no picture or it fails to load. The initials' color is picked from the name, so
      the same person always gets the same color;
      <code>color</code>
      sets one yourself. Screen readers hear the name (or
      <code>alt</code>
      ).
      <code>JtAvatarGroup</code>
      overlaps several avatars and sums up the rest as
      <code>+N</code>
      .
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Pictures, initials, sizes and colors"
      description="A broken picture falls back to the initials; no name shows a person icon. The default slot takes an icon."
    />
    <DocExample
      :component="Group"
      :source="GroupSrc"
      title="Groups"
      description="max counts the +N avatar. total counts people you haven't loaded. Hover +N for the hidden names."
    />
    <DocExample
      :component="InTable"
      :source="InTableSrc"
      title="In a table"
      description="An owner and a team through cell slots."
    />

    <h2>API</h2>
    <DocApiTable title="JtAvatar props" :rows="apiAvatar" />
    <DocApiTable title="JtAvatar slots" :rows="apiAvatarSlots" />
    <DocApiTable title="JtAvatarGroup props" :rows="apiGroup" />
    <DocApiTable title="JtAvatarGroup slots" :rows="apiGroupSlots" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/avatar/Basic.vue';
import BasicSrc from '../../examples/avatar/Basic.vue?raw';
import Group from '../../examples/avatar/Group.vue';
import GroupSrc from '../../examples/avatar/Group.vue?raw';
import InTable from '../../examples/avatar/InTable.vue';
import InTableSrc from '../../examples/avatar/InTable.vue?raw';

const sizeType = "'xs' | 'sm' | 'md' | 'lg' | 'xl' | number";

const apiAvatar: ApiRow[] = [
  {
    name: 'name',
    type: 'string',
    description: 'The person\u2019s name: the initials, the color and what screen readers hear.',
  },
  {
    name: 'src',
    type: 'string',
    description: 'Picture URL. The initials show when it\u2019s missing or fails to load.',
  },
  { name: 'alt', type: 'string', description: 'Text for screen readers in place of name.' },
  {
    name: 'size',
    type: sizeType,
    default: "'md'",
    description: '24, 32, 40, 48 or 64 px, or a number of pixels.',
  },
  {
    name: 'shape',
    type: "'circle' | 'rounded'",
    default: "'circle'",
    description: 'Round, or with rounded corners.',
  },
  {
    name: 'color',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'neutral' | string",
    description: 'Initials background: a color name or any CSS color. Picked from name by default.',
  },
];

const apiAvatarSlots: ApiRow[] = [
  { name: '#default', type: 'slot', description: 'Replaces the initials, e.g. with an icon.' },
];

const apiGroup: ApiRow[] = [
  {
    name: 'items',
    type: 'JtAvatarItem[]',
    description: '{ name?, src?, color?, key? } for each person, in order.',
  },
  {
    name: 'max',
    type: 'number',
    description: 'Most avatars shown, counting the +N one. Shows everyone by default.',
  },
  {
    name: 'total',
    type: 'number',
    description: 'Total people when items holds only some of them; +N counts the rest.',
  },
  { name: 'size', type: sizeType, default: "'md'", description: 'Size of every avatar.' },
  {
    name: 'shape',
    type: "'circle' | 'rounded'",
    default: "'circle'",
    description: 'Shape of every avatar.',
  },
  { name: 'label', type: 'string', description: "Text for screen readers, e.g. 'Assignees'." },
];

const apiGroupSlots: ApiRow[] = [
  {
    name: '#overflow',
    type: '{ count, items }',
    description: 'Replaces the +N text; items are the hidden people you passed.',
  },
];
</script>
