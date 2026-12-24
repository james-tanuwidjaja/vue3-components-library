<template>
  <article class="doc-page" :class="{ 'doc-page--toc': toc }">
    <!-- Sticky beside the page on wide screens; hidden on narrower ones (docs.css). The headings
         inside the live examples are left out. -->
    <aside v-if="toc" class="doc-page__toc">
      <JtTableOfContents
        :container="prose"
        headings=":is(h2, h3):not(.doc-example__preview *, .ex-frame *, [data-toc-skip])"
        :offset="120"
      />
    </aside>
    <header class="doc-page__head">
      <p v-if="eyebrow" class="doc-page__eyebrow">{{ eyebrow }}</p>
      <h1 class="doc-page__title">
        {{ title }}
        <DocReleaseTag :since="since" />
      </h1>
      <p v-if="lead" class="doc-page__lead">{{ lead }}</p>
      <JtAlert v-if="unreleased" color="warning" class="doc-page__unreleased">
        Not on npm yet: this is planned for {{ since }}. The docs follow the main branch; the latest
        release is {{ DOCS_VERSION }}.
      </JtAlert>
    </header>

    <div ref="prose" class="doc-prose">
      <slot />
    </div>

    <footer class="doc-page__foot">
      <a :href="repoUrl" target="_blank" rel="noopener">Edit on GitHub &#x2197;</a>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';

import { JtAlert, JtTableOfContents } from '@james-tanuwidjaja/vue3-components';

import DocReleaseTag from './DocReleaseTag.vue';
import { DOCS_VERSION, releaseStatus } from '../release.util';

const props = withDefaults(
  defineProps<{
    title: string;
    lead?: string;
    eyebrow?: string;
    /** Version the page's component or feature ships in, e.g. '0.12.0'. */
    since?: string;
    /** Show "On this page", the list of the page's headings. */
    toc?: boolean;
  }>(),
  { toc: true },
);

const prose = useTemplateRef<HTMLElement>('prose');

const unreleased = computed(() => releaseStatus(props.since) === 'unreleased');

const repoUrl = 'https://github.com/james-tanuwidjaja/vue3-components-library';
</script>
