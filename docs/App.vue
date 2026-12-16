<template>
  <JtLayout v-model:collapsed="collapsed" :expand-on-hover="true" fixed-footer>
    <template #header>
      <JtHeader>
        <template #actions>
          <span class="doc-version">v{{ DOCS_VERSION }}</span>
          <button
            type="button"
            class="doc-icon-btn"
            :aria-label="dark ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleDark"
          >
            {{ dark ? '\u2600\ufe0e' : '\u263e' }}
          </button>
          <a
            class="doc-icon-btn"
            :href="repoUrl"
            target="_blank"
            rel="noopener"
            aria-label="GitHub repository"
          >
            <GithubIcon />
          </a>
        </template>
      </JtHeader>
    </template>

    <template #sidebar>
      <JtSidebar
        v-model:search="navQuery"
        :items="sidebarItems"
        :link-component="RouterLink"
        :current-path="route.path"
        searchable
        search-placeholder="Search docs"
        @select="navQuery = ''"
      >
        <template #icon="{ item }">
          <!-- A dot on the icon for pages that are unreleased (warning) or new in this minor (info). -->
          <JtBadge
            v-if="releaseStatus(item.since as string | undefined)"
            dot
            :color="
              releaseStatus(item.since as string | undefined) === 'unreleased' ? 'warning' : 'info'
            "
            :label="
              releaseStatus(item.since as string | undefined) === 'unreleased'
                ? 'Unreleased'
                : 'New'
            "
          >
            <i :class="item.icon"></i>
          </JtBadge>
          <i v-else :class="item.icon"></i>
        </template>
        <template #top>
          <RouterLink to="/" class="doc-brand" aria-label="Jt Components home">
            <img class="doc-brand__logo" :src="logoUrl" alt="" width="28" height="28" />
            <span v-if="!collapsed">Jt Components</span>
          </RouterLink>
        </template>
        <template #bottom>
          <a :href="repoUrl" target="_blank" rel="noopener">GitHub &#x2197;</a>
        </template>
      </JtSidebar>
    </template>

    <div class="doc-main">
      <RouterView />
    </div>

    <template #footer>
      <JtFooter>
        <div class="doc-footer">
          <span>&copy; {{ year }} James Tanuwidjaja &middot; MIT licensed</span>
          <a :href="repoUrl" target="_blank" rel="noopener">GitHub &#x2197;</a>
        </div>
      </JtFooter>
    </template>
  </JtLayout>

  <!-- Mounted once for the whole site: every example's openDialog(), confirm() and notify(). -->
  <JtDialogProvider />
  <JtToastProvider />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';

import {
  JtLayout,
  JtHeader,
  JtSidebar,
  JtFooter,
  JtBadge,
  JtDialogProvider,
  JtToastProvider,
} from '@james-tanuwidjaja/vue3-components';
import type { JtMenuItem } from '@james-tanuwidjaja/vue3-components';

import GithubIcon from './components/GithubIcon.vue';
import { nav } from './router';
import { DOCS_VERSION, releaseStatus } from './release.util';

const repoUrl = 'https://github.com/james-tanuwidjaja/vue3-components-library';
// In docs/public, so it keeps its name; BASE_URL adds the GitHub Pages path.
const logoUrl = `${import.meta.env.BASE_URL}logo.png`;
const year = new Date().getFullYear();

const route = useRoute();
const collapsed = ref(false);
const dark = ref(false);
// Cleared after picking a page, so the full menu comes back with that page marked.
const navQuery = ref('');

const sidebarItems = computed<JtMenuItem[]>(() =>
  nav.flatMap((section) => [
    { type: 'title', label: section.title } as JtMenuItem,
    ...section.items.map((item) => ({
      label: item.label,
      to: item.to,
      icon: item.icon,
      since: item.since,
    })),
  ]),
);

function toggleDark(): void {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('jt-theme-dark', dark.value);
}
</script>
