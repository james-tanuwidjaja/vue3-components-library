<template>
  <DocPage
    eyebrow="Feedback"
    title="Spinner"
    since="0.14.0"
    lead="A small spinning ring for something that is loading."
  >
    <p>
      <code>JtSpinner</code>
      takes the color of the text around it, so it fits in buttons, table cells and toasts;
      <code>color</code>
      sets one of the theme colors. Screen readers announce
      <code>label</code>
      ("Loading" by default). Set
      <code>label=""</code>
      when the text next to it already says what is happening. To show how far a task has got, use
      <RouterLink to="/components/progress">Progress</RouterLink>
      .
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Sizes and colors"
      description="Three sizes or any pixel size. Without a color it follows the text color, as in the last one."
    />
    <DocExample
      :component="Loading"
      :source="LoadingSrc"
      title="While data loads"
      description="A spinner in place of content, and a quiet one next to text that already says it."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/spinner/Basic.vue';
import BasicSrc from '../../examples/spinner/Basic.vue?raw';
import Loading from '../../examples/spinner/Loading.vue';
import LoadingSrc from '../../examples/spinner/Loading.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | number",
    default: "'md'",
    description: '16, 24 or 40 px, or a number of pixels.',
  },
  {
    name: 'color',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'",
    description: 'Semantic color. Takes the surrounding text color by default.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Loading'",
    description: 'What screen readers announce. An empty string hides the spinner from them.',
  },
];
</script>
