<template>
  <DocPage
    eyebrow="Getting started"
    title="Theming"
    lead="Theme colors are CSS variables written by createJt() &mdash; configurable at install or at runtime."
  >
    <h2>Configure at install</h2>
    <DocCode :code="configCode" lang="typescript" />

    <h2>Dark mode</h2>
    <p>
      Set
      <code>defaultTheme: 'dark'</code>
      , or toggle the
      <code>jt-theme-dark</code>
      class on
      <code>&lt;html&gt;</code>
      . The &#x263E;/&#x2600;&#xFE0E; button in this site's header does exactly that.
    </p>
    <DocCode :code="darkCode" lang="typescript" />

    <h2>Runtime color override</h2>
    <p>
      Pick a color to update
      <code>--jt-primary</code>
      live:
    </p>
    <div class="doc-example__preview doc-row">
      <input type="color" :value="primary" @input="apply" />
      <JtButton>Primary</JtButton>
      <JtButton variant="tonal">Tonal</JtButton>
      <JtButton variant="outlined">Outlined</JtButton>
      <JtButton variant="text">Text</JtButton>
    </div>
    <DocCode :code="runtimeCode" lang="typescript" />

    <h2>Color palette</h2>
    <p>
      All semantic colors are available as
      <code>--color-jt-*</code>
      CSS variables and as
      <code>color</code>
      prop values on
      <code>JtButton</code>
      .
    </p>
    <div class="theme-palette">
      <div v-for="swatch in swatches" :key="swatch.name" class="theme-swatch">
        <div class="theme-swatch__color" :style="{ background: swatch.value }" />
        <span class="theme-swatch__name">{{ swatch.name }}</span>
        <span class="theme-swatch__value">{{ swatch.value }}</span>
      </div>
    </div>

    <DocApiTable title="Color tokens" :rows="tokens" />

    <h2>Radius</h2>
    <p>
      One base radius drives every corner. Set it with
      <code>radius</code>
      in
      <code>createJt()</code>
      (or the
      <code>--jt-radius</code>
      variable) and the smaller, larger and pill steps follow. Set it to
      <code>0</code>
      for square corners everywhere, pill buttons included.
    </p>
    <DocApiTable title="Radius tokens" :rows="radiusTokens" />

    <h2>Elevation and motion</h2>
    <p>
      Shadows, the dialog backdrop and animation timing are CSS variables on
      <code>:root</code>
      ; override them there or on any container. Animations are turned off when the user prefers
      reduced motion.
    </p>
    <DocApiTable title="Elevation and motion tokens" :rows="effectTokens" />
  </DocPage>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton } from '@james-tanuwidjaja/vue3-components';

import DocPage from '../components/DocPage.vue';
import DocCode from '../components/DocCode.vue';
import DocApiTable from '../components/DocApiTable.vue';
import type { ApiRow } from '../types';

const primary = ref('#0a6cff');

function apply(event: Event): void {
  const value = (event.target as HTMLInputElement).value;
  primary.value = value;
  document.documentElement.style.setProperty('--jt-primary', value);
  document.documentElement.style.setProperty('--jt-primary-hover', value);
}

const configCode = `createJt({
  theme: {
    defaultTheme: 'light',
    colors: { primary: '#16a34a', error: '#dc2626' },
    radius: '1rem',
  },
});`;

const darkCode = `// at install
createJt({ theme: { defaultTheme: 'dark' } });

// or toggle at runtime
document.documentElement.classList.toggle('jt-theme-dark');`;

const runtimeCode = `document.documentElement.style.setProperty('--jt-primary', '#9333ea');`;

const swatches = [
  { name: 'primary', value: '#0a6cff' },
  { name: 'secondary', value: '#71717a' },
  { name: 'success', value: '#15843f' },
  { name: 'danger', value: '#dc2f32' },
  { name: 'warning', value: '#d4760a' },
  { name: 'info', value: '#0a7ea8' },
];

const tokens: ApiRow[] = [
  { name: 'primary', type: 'color', default: '#0a6cff', description: 'Brand / primary color.' },
  { name: 'primaryHover', type: 'color', default: '#0058e0', description: 'Primary hover state.' },
  { name: 'onPrimary', type: 'color', default: '#ffffff', description: 'Text on primary.' },
  { name: 'surface', type: 'color', default: '#ffffff', description: 'Surface / background.' },
  { name: 'surfaceMuted', type: 'color', default: '#f4f4f5', description: 'Muted surface.' },
  { name: 'onSurface', type: 'color', default: '#18181b', description: 'Text on surface.' },
  { name: 'border', type: 'color', default: '#e4e4e7', description: 'Border color.' },
  { name: 'muted', type: 'color', default: '#71717a', description: 'Muted text.' },
  { name: 'error', type: 'color', default: '#dc2f32', description: 'Validation error color.' },
  {
    name: 'success / successHover / onSuccess',
    type: 'color',
    default: '#15843f / #106b32 / #fff',
    description: 'Success semantic color.',
  },
  {
    name: 'warning / warningHover / onWarning',
    type: 'color',
    default: '#d4760a / #b5620a / #fff',
    description: 'Warning semantic color.',
  },
  {
    name: 'danger / dangerHover / onDanger',
    type: 'color',
    default: '#dc2f32 / #c0262a / #fff',
    description: 'Danger UI intent (separate from validation error).',
  },
  {
    name: 'info / infoHover / onInfo',
    type: 'color',
    default: '#0a7ea8 / #08698c / #fff',
    description: 'Info semantic color.',
  },
  {
    name: 'secondary / secondaryHover / onSecondary',
    type: 'color',
    default: '#71717a / #52525b / #fff',
    description: 'Secondary / neutral color.',
  },
];

const radiusTokens: ApiRow[] = [
  {
    name: '--radius-jt',
    type: 'length',
    default: '0.75rem',
    description: 'Base radius (from --jt-radius): fields, menu items, select options.',
  },
  {
    name: '--radius-jt-sm',
    type: 'length',
    default: 'base \u00d7 0.5',
    description: 'Checkboxes and small inputs.',
  },
  {
    name: '--radius-jt-lg',
    type: 'length',
    default: 'base \u00d7 1.5',
    description: 'Dialogs, popovers and the table frame.',
  },
  {
    name: '--radius-jt-full',
    type: 'length',
    default: 'base \u00d7 1000',
    description: 'Pills: buttons, chips, pagination and calendar days.',
  },
];

const effectTokens: ApiRow[] = [
  { name: '--jt-shadow-sm', type: 'shadow', description: 'Subtle lift, used by tooltips.' },
  {
    name: '--jt-shadow-popover',
    type: 'shadow',
    description: 'Select and date panels, rail sidebar.',
  },
  { name: '--jt-shadow-dialog', type: 'shadow', description: 'Dialogs.' },
  { name: '--jt-overlay', type: 'color', description: 'Dialog backdrop.' },
  {
    name: '--jt-duration',
    type: 'time',
    default: '180ms',
    description: 'Transition length; 0ms when reduced motion is preferred.',
  },
  {
    name: '--jt-ease',
    type: 'easing',
    default: 'cubic-bezier(0.2, 0, 0, 1)',
    description: 'Transition curve.',
  },
];
</script>
