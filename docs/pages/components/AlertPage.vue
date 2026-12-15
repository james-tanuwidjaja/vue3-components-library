<template>
  <DocPage
    eyebrow="Feedback"
    title="Alert"
    lead="An inline message box for page and form notices that stay on screen until the situation changes, such as a validation summary or a failed save."
  >
    <p>
      Use
      <code>JtAlert</code>
      for messages that belong to a place on the page. For a short message after an action that goes
      away by itself, use a
      <RouterLink to="/components/toast">toast</RouterLink>
      . Alerts in the
      <code>warning</code>
      and
      <code>danger</code>
      colors are announced to screen readers at once; the rest wait their turn.
    </p>

    <DocExample
      :component="Colors"
      :source="ColorsSrc"
      title="Colors"
      description="info is the default; each color has its own icon."
    />
    <DocExample :component="Variants" :source="VariantsSrc" title="Variants" />
    <DocExample
      :component="TitleActions"
      :source="TitleActionsSrc"
      title="Title, actions and closing"
      description="closable adds a &times; button that emits close; hide the alert with your own v-if."
    />
    <DocExample
      :component="FormFeedback"
      :source="FormFeedbackSrc"
      title="In a form"
      description="Above the fields: a summary when validation fails, the error with a retry when the save fails, and a confirmation when it succeeds."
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

import Colors from '../../examples/alert/Colors.vue';
import ColorsSrc from '../../examples/alert/Colors.vue?raw';
import Variants from '../../examples/alert/Variants.vue';
import VariantsSrc from '../../examples/alert/Variants.vue?raw';
import TitleActions from '../../examples/alert/TitleActions.vue';
import TitleActionsSrc from '../../examples/alert/TitleActions.vue?raw';
import FormFeedback from '../../examples/alert/FormFeedback.vue';
import FormFeedbackSrc from '../../examples/alert/FormFeedback.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'color',
    type: "'info' | 'success' | 'warning' | 'danger'",
    default: "'info'",
    description: 'Semantic color; also picks the icon.',
  },
  {
    name: 'variant',
    type: "'tonal' | 'outlined' | 'filled'",
    default: "'tonal'",
    description: 'Soft tinted fill, colored border, or solid color.',
  },
  { name: 'title', type: 'string', description: 'Bold line above the message.' },
  { name: 'icon', type: 'boolean', default: 'true', description: 'Show the icon for the color.' },
  {
    name: 'closable',
    type: 'boolean',
    default: 'false',
    description: 'Show a \u00d7 button that emits close.',
  },
  {
    name: 'closeLabel',
    type: 'string',
    default: "'Close'",
    description: 'Accessible label of the \u00d7 button.',
  },
];

const apiEvents: ApiRow[] = [
  { name: 'close', type: '() => void', description: 'The \u00d7 button was clicked.' },
  { name: '#default', type: 'slot', description: 'The message.' },
  { name: '#title', type: 'slot', description: 'Replaces the title.' },
  { name: '#icon', type: 'slot', description: 'Replaces the icon.' },
  { name: '#actions', type: 'slot', description: 'Buttons below the message.' },
];
</script>
