<template>
  <DocPage
    eyebrow="Feedback"
    title="Confirm"
    lead="A one-line confirm dialog for deletes and other risky actions, built on openDialog()."
  >
    <p>
      <code>confirm()</code>
      opens a dialog through the same
      <code>&lt;JtDialogProvider /&gt;</code>
      as
      <router-link to="/components/dialog">openDialog()</router-link>
      and resolves
      <code>true</code>
      when the user confirms, or
      <code>false</code>
      on Cancel, the &times; button, Escape or a click on the backdrop.
      <code>confirm.danger()</code>
      is the same with the danger color, a Delete button, and focus on Cancel so a stray Enter
      doesn't delete anything.
    </p>
    <DocCode :code="usageCode" lang="typescript" />

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Confirm"
      description="Set the title, the button labels and the color; the icon follows the color."
    />

    <DocExample
      :component="Danger"
      :source="DangerSrc"
      title="Delete with onConfirm"
      description="The dialog waits for onConfirm with a spinner and can't be closed meanwhile. If it throws, the error shows in the dialog and the user can try again or cancel."
    />

    <DocExample
      :component="TypeToConfirm"
      :source="TypeToConfirmSrc"
      title="Type to confirm"
      description="With requireText, the confirm button stays disabled until the user types that text."
    />

    <h2>API</h2>
    <DocApiTable title="confirm(message, options?)" :rows="apiConfirm" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocCode from '../../components/DocCode.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/confirm/Basic.vue';
import BasicSrc from '../../examples/confirm/Basic.vue?raw';
import Danger from '../../examples/confirm/Danger.vue';
import DangerSrc from '../../examples/confirm/Danger.vue?raw';
import TypeToConfirm from '../../examples/confirm/TypeToConfirm.vue';
import TypeToConfirmSrc from '../../examples/confirm/TypeToConfirm.vue?raw';

const usageCode = `import { confirm } from '@james-tanuwidjaja/vue3-components';

if (await confirm('Discard your changes?')) router.back();

await confirm.danger('Delete this order?', { onConfirm: () => api.deleteOrder(id) });`;

const apiConfirm: ApiRow[] = [
  { name: 'message', type: 'string', description: 'The question or what will happen.' },
  { name: 'options.title', type: 'string', default: "'Are you sure?'", description: 'Title.' },
  {
    name: 'options.confirmText',
    type: 'string',
    default: "'Confirm' ('Delete' for danger)",
    description: 'Label of the confirm button.',
  },
  {
    name: 'options.cancelText',
    type: 'string',
    default: "'Cancel'",
    description: 'Label of the cancel button.',
  },
  {
    name: 'options.color',
    type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'",
    default: "'primary' ('danger' for danger)",
    description: 'Color of the confirm button and the icon.',
  },
  {
    name: 'options.icon',
    type: 'boolean',
    default: 'true',
    description: 'Show the icon for success, info, warning and danger next to the title.',
  },
  {
    name: 'options.onConfirm',
    type: '() => unknown | Promise<unknown>',
    description:
      'Runs on confirm. The dialog waits for it with a spinner; if it throws, the dialog stays open and shows the error.',
  },
  {
    name: 'options.requireText',
    type: 'string',
    description: 'Text the user must type before the confirm button is enabled.',
  },
  {
    name: 'options.requireLabel',
    type: 'string',
    default: 'Type "<requireText>" to confirm',
    description: 'Label of the field for requireText.',
  },
  {
    name: 'options.autofocus',
    type: "'confirm' | 'cancel'",
    default: "'confirm' ('cancel' for danger)",
    description: 'Which button has focus when the dialog opens.',
  },
  {
    name: 'options.persistent',
    type: 'boolean',
    default: 'false',
    description: "Backdrop click and Escape don't close the dialog.",
  },
  { name: 'options.width', type: 'string', description: 'Max width (CSS).' },
  {
    name: 'confirm.danger',
    type: '(message, options?) => Promise<boolean>',
    description: "Danger color, 'Delete' and focus on Cancel; options override them.",
  },
  {
    name: '(returns)',
    type: 'Promise<boolean>',
    description: 'true when confirmed, false otherwise.',
  },
];
</script>
