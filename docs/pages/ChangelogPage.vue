<template>
  <DocPage
    eyebrow="Getting Started"
    title="Changelog"
    lead="Release history for @james-tanuwidjaja/vue3-components."
  >
    <section v-for="release in releases" :key="release.version" class="changelog-release">
      <h2 :data-toc-label="versionLabel(release.version)">
        <span class="changelog-release__version">{{ versionLabel(release.version) }}</span>
        <span v-if="release.date" class="changelog-release__date">{{ release.date }}</span>
      </h2>

      <template v-for="group in release.groups" :key="group.label">
        <h3 data-toc-skip>{{ group.label }}</h3>
        <ul>
          <li v-for="(item, index) in group.items" :key="index">
            <InlineMarkdown :nodes="item" />
          </li>
        </ul>
      </template>
    </section>
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../components/DocPage.vue';
import InlineMarkdown from '../components/InlineMarkdown';
import { parseChangelog } from './changelog.util';

import changelog from '../../CHANGELOG.md?raw';

// Rendered from CHANGELOG.md so the page can't drift from the file.
const releases = parseChangelog(changelog);

/** "0.8.0" reads as "v0.8.0"; headings such as "Unreleased" stay as they are. */
function versionLabel(version: string): string {
  return /^\d/.test(version) ? `v${version}` : version;
}
</script>

<style scoped>
.changelog-release {
  margin-bottom: 2.5rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--color-jt-border);
}

.changelog-release:last-child {
  border-bottom: none;
}

.changelog-release h2 {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  font-size: 1.375rem;
  font-weight: 700;
  margin: 0 0 0.75rem;
}

.changelog-release__version {
  color: var(--color-jt-on-surface);
}

.changelog-release__date {
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--color-jt-muted);
}
</style>
