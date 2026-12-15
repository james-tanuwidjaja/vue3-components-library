<template>
  <DocPage
    eyebrow="Feedback"
    title="Drawer"
    since="0.13.0"
    lead="A panel that slides in from the side to show or edit a record without leaving the list."
  >
    <p>
      Bind it with
      <code>v-model:open</code>
      . It is teleported to the body, so it can live next to the list it belongs to. By default it
      is modal: the page is dimmed and doesn't scroll, Tab stays inside the drawer, and the &times;
      button, Esc or a click on the dimmed page close it. Focus moves into the drawer when it opens
      and goes back to the button that opened it when it closes.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Basic usage"
      description="A record's details in a JtDescriptionList. side puts it on the left or right; the footer slot gets a close function."
    />
    <DocExample
      :component="EditRecord"
      :source="EditRecordSrc"
      title="Editing with unsaved changes"
      description="before-close runs before the drawer closes itself and can keep it open. Here it asks with confirm() when the form is dirty. Setting open to false from code skips it, so saving closes at once."
    />
    <DocExample
      :component="NonModal"
      :source="NonModalSrc"
      title="Next to the list"
      description=":modal='false' keeps the page usable: no dimming, no scroll lock, no focus trap. Pick another row and the drawer shows it."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events" :rows="apiEvents" />
    <DocApiTable title="Slots" :rows="apiSlots" />
    <DocApiTable title="Ref" :rows="apiExpose" />
    <DocApiTable title="CSS variables" :rows="apiCss" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/drawer/Basic.vue';
import BasicSrc from '../../examples/drawer/Basic.vue?raw';
import EditRecord from '../../examples/drawer/EditRecord.vue';
import EditRecordSrc from '../../examples/drawer/EditRecord.vue?raw';
import NonModal from '../../examples/drawer/NonModal.vue';
import NonModalSrc from '../../examples/drawer/NonModal.vue?raw';

const apiProps: ApiRow[] = [
  {
    name: 'open',
    type: 'boolean',
    default: 'false',
    description: 'Whether the drawer is open (v-model:open).',
  },
  { name: 'title', type: 'string', description: 'Heading in the header.' },
  {
    name: 'side',
    type: "'right' | 'left'",
    default: "'right'",
    description: 'Edge it slides in from.',
  },
  {
    name: 'width',
    type: 'string',
    default: "'28rem'",
    description: "Panel width (CSS), e.g. '32rem' or '50vw'. Never wider than the screen.",
  },
  {
    name: 'modal',
    type: 'boolean',
    default: 'true',
    description:
      'Dims the page, stops it from scrolling and keeps Tab inside. false leaves the page usable.',
  },
  {
    name: 'persistent',
    type: 'boolean',
    default: 'false',
    description: "Clicking the dimmed page and Esc don't close it; the \u00d7 button still does.",
  },
  { name: 'hideClose', type: 'boolean', default: 'false', description: 'Hide the \u00d7 button.' },
  {
    name: 'beforeClose',
    type: '(reason) => boolean | Promise<boolean>',
    description:
      "Runs before the drawer closes itself; return false to keep it open. reason is 'close', 'backdrop', 'escape' or 'api'.",
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'update:open',
    type: '(open: boolean)',
    description: 'The drawer closed itself.',
  },
  {
    name: 'close',
    type: "(reason: 'close' | 'backdrop' | 'escape' | 'api')",
    description: 'The drawer closed itself, and how. Not emitted when you set open to false.',
  },
];

const apiSlots: ApiRow[] = [
  { name: '#default', type: '{ close }', description: 'The body. It scrolls on its own.' },
  { name: '#title', type: 'slot', description: 'Replaces the title.' },
  {
    name: '#actions',
    type: '{ close }',
    description: 'Buttons or a JtActionMenu in the header, next to \u00d7.',
  },
  {
    name: '#footer',
    type: '{ close }',
    description: 'A row under the body, e.g. Save and Cancel. close() asks before-close first.',
  },
];

const apiExpose: ApiRow[] = [
  {
    name: 'close()',
    type: '() => Promise<boolean>',
    description: 'Closes the drawer, asking before-close first. Resolves true when it closed.',
  },
];

const apiCss: ApiRow[] = [
  {
    name: '--jt-drawer-width',
    type: 'length',
    default: '28rem',
    description: 'Default width of every drawer; the width prop overrides it.',
  },
];
</script>
