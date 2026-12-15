<template>
  <DocPage
    eyebrow="Getting started"
    title="Installation"
    lead="Add the package, install the plugin, and import the stylesheet once."
  >
    <h2>1. Install</h2>
    <p>Install the package from npm:</p>
    <DocCode :code="installCode" lang="bash" />

    <h2>2. Register the plugin</h2>
    <p>
      Install
      <code>createJt()</code>
      in your app entry. It registers every
      <code>Jt*</code>
      component globally, provides the resolved config, and applies the theme.
    </p>
    <DocCode :code="setupCode" lang="typescript" />

    <h2>3. Import the styles</h2>
    <p>
      The library ships one precompiled stylesheet &mdash; import it once (already shown above):
    </p>
    <DocCode :code="stylesCode" lang="typescript" />

    <h2>Plugin options</h2>
    <p>Everything is optional and overridable per component.</p>
    <DocCode :code="optionsCode" lang="typescript" />

    <h2>Use a component</h2>
    <DocCode :code="usageCode" lang="xml" />

    <h2>Dialogs, confirms and toasts</h2>
    <p>
      <code>openDialog()</code>
      ,
      <code>confirm()</code>
      and
      <code>notify()</code>
      render through providers. Mount them once near your app root.
    </p>
    <DocCode :code="providersCode" lang="xml" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../components/DocPage.vue';
import DocCode from '../components/DocCode.vue';

import { SETUP_CODE } from './installation.constant';

const installCode = `npm install @james-tanuwidjaja/vue3-components`;

const setupCode = SETUP_CODE;

const stylesCode = `import '@james-tanuwidjaja/vue3-components/styles';`;

const optionsCode = `createJt({
  theme: {
    defaultTheme: 'light',          // 'light' | 'dark'
    colors: { primary: '#2563eb' }, // any palette key
    radius: '0.5rem',
  },
  locale: {
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm',            // since 0.13.0; 'hh:mm a' for AM/PM, in date-times too
    money: { symbol: '', thousands: '.', decimal: ',', precision: 2 }, // symbol since 0.15.0, e.g. 'Rp '
  },
  defaults: {
    global: { density: 'comfortable' },
    JtButton: { size: 'md' },
  },
});`;

const usageCode = `<template>
  <JtButton @click="save">Save</JtButton>
</template>`;

const providersCode = `<!-- App.vue -->
<template>
  <RouterView />
  <JtDialogProvider />
  <JtToastProvider />
</template>`;
</script>
