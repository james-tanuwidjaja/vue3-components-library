<template>
  <DocPage
    eyebrow="Data"
    title="Infinite Scroll"
    since="0.14.0"
    lead="Loads more items as you scroll near the end of a list, for feeds, logs and long search results."
  >
    <p>
      Put your list inside
      <code>JtInfiniteScroll</code>
      and listen to
      <code>load</code>
      . When the end of the list comes within
      <code>distance</code>
      pixels of view, it emits
      <code>load</code>
      with a
      <code>done</code>
      function and shows a spinner. Fetch the next items, add them to your list and call
      <code>done()</code>
      ;
      <code>done('empty')</code>
      says there is nothing more, and
      <code>done('error')</code>
      shows the error with a Try again button. It never asks again while a load is running, and asks
      again by itself when the new items don't fill the space yet.
    </p>
    <p>
      Without a
      <code>height</code>
      the page scrolls and the end is watched in the viewport; with one it scrolls on its own. For
      lists your users page through on purpose, use
      <RouterLink to="/components/pagination">Pagination</RouterLink>
      instead.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="A box 320 px high that loads 15 people at a time until the API runs out."
    />
    <DocExample
      :component="Errors"
      :source="ErrorsSrc"
      title="Errors and starting over"
      description="Every third request fails here to show the error slot, which gets a retry function. A new search clears the list and calls reset() through a template ref."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events and slots" :rows="apiEvents" />
    <DocApiTable title="Ref" :rows="apiExpose" />
  </DocPage>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/infinite-scroll/Basic.vue';
import BasicSrc from '../../examples/infinite-scroll/Basic.vue?raw';
import Errors from '../../examples/infinite-scroll/Errors.vue';
import ErrorsSrc from '../../examples/infinite-scroll/Errors.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'distance',
    type: 'number',
    default: '200',
    description: 'How close to the end, in pixels, the next load starts.',
  },
  {
    name: 'height',
    type: 'number | string',
    description:
      'Makes it a scroll box of this height (400 or "60vh"). Without it the page scrolls.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Stop loading, e.g. while filters change.',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'No more items'",
    description: "Shown after done('empty'). An empty string shows nothing.",
  },
  {
    name: 'errorText',
    type: 'string',
    default: '"Couldn\'t load more items."',
    description: "Shown after done('error').",
  },
  { name: 'retryText', type: 'string', default: "'Try again'", description: 'The retry button.' },
  {
    name: 'loadMoreText',
    type: 'string',
    default: "'Load more'",
    description: 'Button shown instead in browsers without IntersectionObserver.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'load',
    type: '({ done })',
    description: "Load the next items, then call done() with 'ok' (default), 'empty' or 'error'.",
  },
  { name: '#default', type: '', description: 'Your list.' },
  { name: '#loading', type: '', description: 'Replaces the spinner while a load runs.' },
  { name: '#empty', type: '', description: 'Replaces the end text.' },
  { name: '#error', type: '{ retry }', description: 'Replaces the error text and button.' },
];

const apiExpose: ApiRow[] = [
  {
    name: 'reset()',
    type: '() => void',
    description: 'Start over after you cleared the list; a pending done() is ignored.',
  },
  { name: 'retry()', type: '() => void', description: 'Retry after an error.' },
  { name: 'load()', type: '() => void', description: 'Ask for more now.' },
  {
    name: 'status',
    type: "'idle' | 'loading' | 'empty' | 'error'",
    description: 'Where it is now.',
  },
];
</script>
