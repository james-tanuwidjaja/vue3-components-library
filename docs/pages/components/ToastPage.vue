<template>
  <DocPage
    eyebrow="Feedback"
    title="Toast"
    lead="Short messages after an action, such as Saved or Couldn't connect. notify() shows one from anywhere and returns a handle you can await, close or update."
  >
    <p>
      Mount
      <code>&lt;JtToastProvider /&gt;</code>
      once near your app root, next to
      <code>&lt;JtDialogProvider /&gt;</code>
      . Then call
      <code>notify()</code>
      or one of its shorthands from any component, store or service. Toasts stack, close by
      themselves after
      <code>duration</code>
      , and pause while the pointer is over them or focus is inside them. Toasts in the
      <code>danger</code>
      and
      <code>warning</code>
      colors are announced to screen readers at once; the rest wait their turn.
    </p>
    <DocCode :code="setupCode" />

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Colors"
      description="notify() is neutral; notify.success(), info(), warning() and error() set the color and its icon. duration: 0 keeps the error until it is closed."
    />

    <DocExample
      :component="Positions"
      :source="PositionsSrc"
      title="Positions"
      description="The provider's position is the default; one toast can choose its own."
    />

    <DocExample
      :component="Undo"
      :source="UndoSrc"
      title="Undo"
      description="Await the handle: it resolves with the reason the toast closed, 'action' when its button was clicked."
    />

    <DocExample
      :component="Progress"
      :source="ProgressSrc"
      title="Loading, then done"
      description="notify.promise() shows a spinner until the promise settles, then the success or error message in the same toast. handle.update() does the same by hand."
    />

    <DocExample
      :component="Standalone"
      :source="StandaloneSrc"
      title="JtToast on its own"
      description="JtToast also renders inline, without the provider; you decide when to show and hide it."
    />

    <h2>API</h2>
    <DocApiTable title="notify(message, options?)" :rows="apiNotify" />
    <DocApiTable title="Handle (returned by notify())" :rows="apiHandle" />
    <DocApiTable title="JtToastProvider props" :rows="apiProvider" />
    <DocApiTable title="JtToast props" :rows="apiToast" />
    <DocApiTable title="JtToast events and slots" :rows="apiToastEvents" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocCode from '../../components/DocCode.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/toast/Basic.vue';
import BasicSrc from '../../examples/toast/Basic.vue?raw';
import Positions from '../../examples/toast/Positions.vue';
import PositionsSrc from '../../examples/toast/Positions.vue?raw';
import Undo from '../../examples/toast/Undo.vue';
import UndoSrc from '../../examples/toast/Undo.vue?raw';
import Progress from '../../examples/toast/Progress.vue';
import ProgressSrc from '../../examples/toast/Progress.vue?raw';
import Standalone from '../../examples/toast/Standalone.vue';
import StandaloneSrc from '../../examples/toast/Standalone.vue?raw';

const setupCode = `<!-- App.vue -->
<template>
  <RouterView />
  <JtDialogProvider />
  <JtToastProvider position="bottom-right" />
</template>`;

const apiNotify: ApiRow[] = [
  { name: 'message', type: 'string', description: 'The message.' },
  { name: 'options.title', type: 'string', description: 'Bold line above the message.' },
  {
    name: 'options.color',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'",
    description: 'Semantic color. Leave it out for a neutral toast.',
  },
  {
    name: 'options.duration',
    type: 'number',
    default: "provider's duration",
    description: 'Milliseconds before it closes; 0 keeps it until closed.',
  },
  {
    name: 'options.position',
    type: 'JtToastPosition',
    default: "provider's position",
    description:
      "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'.",
  },
  {
    name: 'options.action',
    type: 'string',
    description: "Label of an action button, e.g. 'Undo'. Closes the toast with reason 'action'.",
  },
  {
    name: 'options.closable',
    type: 'boolean',
    default: 'true',
    description: 'Show the \u00d7 button.',
  },
  {
    name: 'options.icon',
    type: 'boolean',
    default: 'true',
    description: 'Show the icon for success, info, warning and danger.',
  },
  {
    name: 'options.loading',
    type: 'boolean',
    default: 'false',
    description: 'Show a spinner in place of the icon.',
  },
  {
    name: 'notify.success / info / warning / error',
    type: '(message, options?) => handle',
    description: 'Shorthands that set the color; error uses danger.',
  },
  {
    name: 'notify.promise',
    type: '(promise | () => promise, { loading, success, error }, options?) => Promise<T>',
    description:
      'One toast from loading to success or error. success and error can be functions of the result. Settles like the promise you pass, so catch its rejection.',
  },
  {
    name: 'closeToast(id) / clearToasts()',
    type: 'function',
    description: "Close one toast or all of them from code (reason 'dismiss').",
  },
];

const apiHandle: ApiRow[] = [
  {
    name: 'await handle',
    type: 'Promise<{ reason }>',
    description:
      "Resolves when the toast closes: 'timeout', 'close' (\u00d7 button), 'action' or 'dismiss' (from code, or over the provider's max).",
  },
  { name: 'id', type: 'number', description: 'The toast id, for closeToast().' },
  { name: 'close()', type: '() => void', description: "Close it now (reason 'dismiss')." },
  {
    name: 'update(patch)',
    type: '(patch) => void',
    description:
      'Change message, title, color, duration, action, closable, icon or loading. The timer starts again.',
  },
];

const apiProvider: ApiRow[] = [
  {
    name: 'position',
    type: 'JtToastPosition',
    default: "'top-right'",
    description: 'Where toasts appear when notify() does not say.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '4000',
    description: 'Milliseconds before a toast closes when notify() does not say; 0 keeps them.',
  },
  {
    name: 'max',
    type: 'number',
    default: '5',
    description: 'Most toasts at one position; a new one over the limit closes the oldest.',
  },
];

const apiToast: ApiRow[] = [
  { name: 'message', type: 'string', description: 'The message (or use the default slot).' },
  { name: 'title', type: 'string', description: 'Bold line above the message.' },
  { name: 'color', type: 'JtToastColor', description: 'Semantic color.' },
  {
    name: 'duration',
    type: 'number',
    default: '0',
    description: "Milliseconds before it emits close with 'timeout'; 0 never times out.",
  },
  { name: 'action', type: 'string', description: 'Label of an action button.' },
  { name: 'closable', type: 'boolean', default: 'true', description: 'Show the \u00d7 button.' },
  { name: 'icon', type: 'boolean', default: 'true', description: 'Show the status icon.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show a spinner.' },
];

const apiToastEvents: ApiRow[] = [
  {
    name: 'close',
    type: "(reason: 'timeout' | 'close' | 'action') => void",
    description: 'The timer ran out, or the \u00d7 or action button was clicked.',
  },
  { name: '#default', type: 'slot', description: 'Replaces the message.' },
  { name: '#title', type: 'slot', description: 'Replaces the title.' },
];
</script>
