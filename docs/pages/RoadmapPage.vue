<template>
  <DocPage eyebrow="Getting Started" title="Roadmap" lead="What's planned next for the library.">
    <p v-for="(paragraph, index) in roadmap.intro" :key="index">
      <InlineMarkdown :nodes="paragraph" />
    </p>

    <section v-for="section in roadmap.sections" :key="section.title" class="roadmap-section">
      <h2>{{ section.title }}</h2>
      <p v-for="(paragraph, index) in section.intro" :key="index">
        <InlineMarkdown :nodes="paragraph" />
      </p>
      <ul v-if="section.items.length">
        <li v-for="(item, index) in section.items" :key="index">
          <InlineMarkdown :nodes="item" />
        </li>
      </ul>
    </section>
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../components/DocPage.vue';
import InlineMarkdown from '../components/InlineMarkdown';
import { parseRoadmap } from './roadmap.util';

import roadmapMarkdown from '../../ROADMAP.md?raw';

const repoBlob = 'https://github.com/james-tanuwidjaja/vue3-components-library/blob/main/';

// Rendered from ROADMAP.md so the page can't drift from the file. The changelog link opens the
// Changelog page; links to other files in the repo open them on GitHub.
const roadmap = parseRoadmap(roadmapMarkdown, (href) =>
  href === 'CHANGELOG.md' ? `${import.meta.env.BASE_URL}changelog` : `${repoBlob}${href}`,
);
</script>

<style scoped>
.roadmap-section {
  margin-top: 2rem;
}

.roadmap-section h2 {
  font-size: 1.375rem;
  font-weight: 700;
  margin: 0 0 0.5rem;
}

.roadmap-section p {
  color: var(--color-jt-muted);
}

.roadmap-section li + li {
  margin-top: 0.375rem;
}
</style>
