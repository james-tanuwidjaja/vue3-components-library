<template>
  <DocPage eyebrow="Examples" :title="title" :lead="lead">
    <div class="ex-page ex-frame">
      <component :is="app" />
    </div>

    <h2>Components used</h2>
    <ul class="ex-components">
      <li v-for="item in components" :key="item.name">
        <RouterLink :to="item.to">
          <code>{{ item.name }}</code>
        </RouterLink>
        <span v-if="item.via" class="ex-muted">&nbsp;through {{ item.via }}</span>
      </li>
    </ul>

    <template v-if="$slots.gaps">
      <h2>Gaps and workarounds</h2>
      <slot name="gaps" />
    </template>

    <h2>Source</h2>
    <p>
      Every view and the mock data are in
      <a :href="sourceUrl(folder)" target="_blank" rel="noopener">
        <code>docs/examples/{{ folder }}</code>
        &#x2197;
      </a>
      : an
      <code>App.vue</code>
      with the shell, one file per view and a
      <code>data.ts</code>
      that stands in for the API. The most instructive views:
    </p>
    <template v-for="file in snippets" :key="file">
      <h3>{{ file }}</h3>
      <DocCode :code="sources[file] ?? ''" lang="xml" />
    </template>
  </DocPage>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';
import { RouterLink } from 'vue-router';

import DocCode from '../../components/DocCode.vue';
import DocPage from '../../components/DocPage.vue';
import { sourceUrl, usedComponents } from './components.util';

const props = defineProps<{
  title: string;
  lead: string;
  /** The example's root component (its App.vue). */
  app: Component;
  /** Folder name under docs/examples/. */
  folder: string;
  /** Raw source of every file in the folder, by file name. */
  sources: Record<string, string>;
  /** File names to show in full under "Source". */
  snippets: string[];
}>();

const components = computed(() => usedComponents(Object.values(props.sources)));
</script>
