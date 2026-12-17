import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';

import { createJt } from '@james-tanuwidjaja/vue3-components';
import '@james-tanuwidjaja/vue3-components/styles';
import 'highlight.js/styles/github-dark.css';
import '@mdi/font/css/materialdesignicons.min.css';
import './assets/docs.css';

import App from './App.vue';
import { routes } from './router';
import { installMainScroll } from './scroll.util';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});
// The layout scrolls its main area, not the window; see scroll.util.ts.
installMainScroll(router);

const jt = createJt();
createApp(App).use(jt).use(router).mount('#app');

// JtChart draws with Chart.js, which apps install and hand to createJt({ chart }). The docs load
// it after the app, so pages without charts don't wait for it; charts draw once it's there.
void import('chart.js').then(({ Chart, registerables }) => {
  Chart.register(...registerables);
  jt.config.chart = Chart;
});
