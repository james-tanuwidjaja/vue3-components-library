/**
 * Code samples for the Installation page.
 *
 * Kept out of the page's `<script setup>` because Vite's dependency scanner reads import
 * lines from Vue script blocks with a regex, so an `import ... from './App.vue'` line inside
 * a template string there is treated as a real import and fails to resolve.
 */
export const SETUP_CODE = `// main.ts
import { createApp } from 'vue';
import App from './App.vue';

import { createJt } from '@james-tanuwidjaja/vue3-components';
import '@james-tanuwidjaja/vue3-components/styles';

const jt = createJt();

createApp(App).use(jt).mount('#app');`;
