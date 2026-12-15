<template>
  <DocPage
    eyebrow="Navigation"
    title="Tabs"
    lead="Tabs on the left, right or top of the content. Turn on linear mode for steps that must be completed in order, and wrap them in one JtForm to validate every tab with a single submit."
  >
    <p>
      Put a
      <code>JtTabPanel</code>
      per tab inside
      <code>JtTabs</code>
      . Every panel stays mounted (hidden ones are only hidden), so fields keep their values and an
      enclosing
      <code>JtForm</code>
      validates the fields in every tab, opened or not. Bind all tabs to one model and a later tab
      can use what an earlier one filled in.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Placement"
      description="Side tabs move above the content when the component is narrower than 40rem."
    />

    <DocExample
      :component="Steps"
      :source="StepsSrc"
      title="Steps (linear)"
      description="Next validates the current step, then runs the before-next guard. Back is always allowed; a later step opens by click once every step before it is completed."
    />

    <DocExample
      :component="FormTabs"
      :source="FormTabsSrc"
      title="One form across tabs"
      description="Save sits outside the tabs. Submitting validates every tab, marks the tabs that have errors with a count, and stays on the current tab."
    />

    <DocExample
      :component="Sticky"
      :source="StickySrc"
      title="Sticky tabs and actions"
      since="0.12.0"
      description="sticky keeps the tab list in view while the content scrolls; sticky-actions keeps Back and Next at the bottom. Scroll the box."
    />

    <h2>API</h2>
    <DocApiTable title="JtTabs props" :rows="apiTabs" />
    <DocApiTable title="JtTabs events" :rows="apiEvents" />
    <DocApiTable title="JtTabs slots" :rows="apiSlots" />
    <DocApiTable title="JtTabs ref" :rows="apiExpose" />
    <DocApiTable title="JtTabPanel props" :rows="apiPanel" />
    <DocApiTable title="CSS variables" :rows="apiCss" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/tabs/Basic.vue';
import BasicSrc from '../../examples/tabs/Basic.vue?raw';
import Steps from '../../examples/tabs/Steps.vue';
import StepsSrc from '../../examples/tabs/Steps.vue?raw';
import FormTabs from '../../examples/tabs/FormTabs.vue';
import FormTabsSrc from '../../examples/tabs/FormTabs.vue?raw';
import Sticky from '../../examples/tabs/Sticky.vue';
import StickySrc from '../../examples/tabs/Sticky.vue?raw';

const apiTabs: ApiRow[] = [
  {
    name: 'modelValue',
    type: 'string | number',
    description: 'Value of the selected panel (v-model). Defaults to the first enabled panel.',
  },
  {
    name: 'placement',
    type: "'top' | 'left' | 'right'",
    default: "'top'",
    description: 'Where the tab list sits relative to the content.',
  },
  {
    name: 'linear',
    type: 'boolean',
    default: 'false',
    description:
      'Step mode: numbered tabs, moving forward validates the current step, and a later step opens only once every step before it is completed.',
  },
  {
    name: 'beforeNext',
    type: '({ from, to }) => boolean | void | Promise<boolean | void>',
    description:
      'Linear mode: runs after the current step passes validation, before moving forward. Return false to stay.',
  },
  { name: 'label', type: 'string', description: 'Accessible name for the tab list.' },
  {
    name: 'sticky',
    type: 'boolean',
    default: 'false',
    description:
      'Keep the tab list in view while the page scrolls; only the content moves. Offset: --jt-tabs-sticky-top.',
    since: '0.12.0',
  },
  {
    name: 'stickyActions',
    type: 'boolean',
    default: 'false',
    description:
      'Show the actions slot in a JtActionBar that sticks to the bottom while the content scrolls.',
    since: '0.12.0',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'update:modelValue',
    type: '(value: string | number)',
    description: 'The selected panel changed.',
  },
];

const apiSlots: ApiRow[] = [
  { name: 'default', type: '\u2014', description: 'The JtTabPanel components.' },
  {
    name: 'tab',
    type: '{ panel, index, active, completed, errorCount }',
    description: 'Custom tab label; defaults to the panel title.',
  },
  {
    name: 'actions',
    type: '{ next, prev, goTo, active, index, isFirst, isLast, busy }',
    description:
      'Footer under the content, for Back / Next buttons. busy is true while before-next runs.',
  },
];

const apiExpose: ApiRow[] = [
  {
    name: 'next()',
    type: 'Promise<boolean>',
    description: 'Move to the next tab; in linear mode the current step must pass first.',
  },
  { name: 'prev()', type: 'void', description: 'Move to the previous enabled tab.' },
  {
    name: 'goTo(value)',
    type: 'Promise<boolean>',
    description: 'Open a tab by value, following the same rules as clicking it.',
  },
  {
    name: 'validate()',
    type: 'boolean',
    description: 'Validate the fields in every panel (useful without a JtForm).',
  },
  {
    name: 'restart()',
    type: 'void',
    description: 'Clear completed steps and go back to the first tab.',
  },
  { name: 'active', type: 'string | number', description: 'Value of the selected panel.' },
  { name: 'busy', type: 'boolean', description: 'true while before-next runs.' },
];

const apiPanel: ApiRow[] = [
  {
    name: 'value',
    type: 'string | number',
    default: 'generated id',
    description: 'Identifies the panel for v-model and goTo().',
  },
  { name: 'title', type: 'string', description: 'Text of the tab.' },
  {
    name: 'icon',
    type: 'string | Component',
    description:
      'Tab icon: an icon-font class or a component. Linear mode shows the step number instead.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'The tab can\u2019t be opened.',
  },
];

const apiCss: ApiRow[] = [
  {
    name: '--jt-tabs-list-width',
    type: 'length',
    default: '14rem',
    description: 'Width of the tab list when placement is left or right.',
  },
  {
    name: '--jt-tabs-sticky-top',
    type: 'length',
    default: '0px',
    description: 'With sticky: gap between the tab list and the top of the scroll area.',
    since: '0.12.0',
  },
];
</script>
