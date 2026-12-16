<template>
  <DocPage
    eyebrow="Components"
    title="Dialog"
    lead="Promise-based dialogs: openDialog() returns a promise resolved from inside the dialog."
  >
    <p>
      Mount
      <code>&lt;JtDialogProvider /&gt;</code>
      once near your app root. Open a dialog component with
      <code>openDialog()</code>
      and resolve it via
      <code>useDialog().close(value)</code>
      . Dialogs can also be
      <strong>stacked</strong>
      (opened from within another dialog). For a plain yes/no question, use
      <router-link to="/components/confirm">confirm()</router-link>
      .
    </p>

    <DocExample
      :component="PromiseDialog"
      :source="PromiseDialogSrc"
      title="Confirm dialog"
      description="Click delete, then confirm or cancel &mdash; the button resolves the awaited promise."
    />

    <h2>Fields and menus in a dialog</h2>
    <p>
      Selects, autocompletes, date and time pickers, action menus, table filters and tooltips open
      above the dialog they are in, also in a dialog stacked on another one. Esc closes an open list
      or calendar first; the next Esc closes the dialog (unless it is
      <code>persistent</code>
      ).
    </p>

    <DocExample
      :component="FieldsInDialog"
      :source="ScheduleDialogSrc"
      title="Form fields in a dialog"
      since="0.17.0"
      description="The dialog component (ScheduleDialog.vue), opened with openDialog(ScheduleDialog). Open the select or the calendar, then press Esc."
    />

    <h2>API</h2>
    <DocApiTable title="openDialog(component, props?, options?)" :rows="apiOpen" />
    <DocApiTable title="JtDialog props" :rows="apiDialog" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import PromiseDialog from '../../examples/dialog/PromiseDialog.vue';
import PromiseDialogSrc from '../../examples/dialog/PromiseDialog.vue?raw';
import FieldsInDialog from '../../examples/dialog/FieldsInDialog.vue';
import ScheduleDialogSrc from '../../examples/dialog/ScheduleDialog.vue?raw';

const apiOpen: ApiRow[] = [
  { name: 'component', type: 'Component', description: 'The dialog component to render.' },
  {
    name: 'props',
    type: 'Record<string, unknown>',
    default: '{}',
    description: 'Props passed to the component.',
  },
  {
    name: 'options.persistent',
    type: 'boolean',
    default: 'false',
    description: 'Disable backdrop/Escape close.',
  },
  {
    name: '(returns)',
    type: 'Promise<T>',
    description: 'Resolves with the value passed to close().',
  },
];

const apiDialog: ApiRow[] = [
  { name: 'title', type: 'string', description: 'Header title.' },
  {
    name: 'hideClose',
    type: 'boolean',
    default: 'false',
    description: 'Hide the header \u00d7 button.',
  },
  { name: 'width', type: 'string', description: 'Max width (CSS).' },
];
</script>
