<template>
  <aside
    class="jt-sidebar"
    :class="{ 'jt-sidebar--rail': isRail, 'jt-sidebar--hovered': hovered }"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
  >
    <div class="jt-sidebar__inner">
      <div v-if="$slots.top" class="jt-sidebar__top"><slot name="top" /></div>

      <div v-if="searchable" class="jt-sidebar__search" role="search">
        <slot name="search" v-bind="searchSlotProps">
          <button
            type="button"
            class="jt-sidebar__search-toggle"
            :aria-label="searchPlaceholder"
            @click="focusSearch"
          >
            <svg v-bind="searchIconAttrs">
              <path d="m21 21-4.3-4.3" />
              <circle cx="11" cy="11" r="7" />
            </svg>
          </button>
          <div class="jt-sidebar__search-field">
            <svg class="jt-sidebar__search-icon" v-bind="searchIconAttrs">
              <path d="m21 21-4.3-4.3" />
              <circle cx="11" cy="11" r="7" />
            </svg>
            <input
              ref="searchInput"
              v-model="query"
              type="search"
              class="jt-sidebar__search-input"
              autocomplete="off"
              :placeholder="searchPlaceholder"
              :aria-label="searchPlaceholder"
              @keydown.esc="clearSearch"
            />
            <button
              v-if="query"
              type="button"
              class="jt-sidebar__search-clear"
              :aria-label="clearSearchText"
              @click="clearAndFocus"
            >
              <svg v-bind="searchIconAttrs"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
        </slot>
      </div>

      <div class="jt-sidebar__menu" :aria-busy="loading || searching ? 'true' : undefined">
        <slot>
          <div v-if="showPlaceholder" class="jt-sidebar__placeholder">
            <slot name="loading">
              <div v-for="row in 5" :key="row" class="jt-sidebar__placeholder-row">
                <JtSkeleton variant="circle" width="1.25rem" height="1.25rem" />
                <JtSkeleton class="jt-sidebar__placeholder-text" variant="text" />
              </div>
            </slot>
          </div>

          <div v-else-if="activeError" class="jt-sidebar__state" role="alert">
            <slot name="error" v-bind="activeError">
              <span>{{ activeError.source === 'load' ? errorText : searchErrorText }}</span>
              <button type="button" class="jt-sidebar__retry" @click="activeError.retry()">
                {{ retryText }}
              </button>
            </slot>
          </div>

          <template v-else-if="searchActive && results">
            <div v-if="!hasResults" class="jt-sidebar__state" aria-live="polite">
              <slot name="empty" :query="trimmedQuery">{{ noResultsText }}</slot>
            </div>
            <JtSidebarMenu
              v-else
              class="jt-sidebar__results"
              :class="{ 'jt-sidebar__results--stale': searching }"
              :items="results.items"
              :can-access="canAccess"
              :link-component="linkComponent"
              :current-path="currentPath"
              :highlight="trimmedQuery"
              :hint="results.hint"
              :expanded="results.expanded"
              @select="onSelect"
            >
              <template v-if="$slots.icon" #icon="slotProps">
                <slot name="icon" v-bind="slotProps" />
              </template>
            </JtSidebarMenu>
          </template>

          <!-- Stays mounted while searching, so the groups the user opened are kept. -->
          <JtSidebarMenu
            v-show="!searchActive && !showPlaceholder && !activeError"
            :items="menuItems"
            :can-access="canAccess"
            :link-component="linkComponent"
            :current-path="currentPath"
            @select="onSelect"
          >
            <template v-if="$slots.icon" #icon="slotProps">
              <slot name="icon" v-bind="slotProps" />
            </template>
          </JtSidebarMenu>
        </slot>
      </div>

      <div v-if="$slots.bottom" class="jt-sidebar__bottom"><slot name="bottom" /></div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';

import JtSidebarMenu from '../internal/JtSidebarMenu.vue';
import JtSkeleton from '../JtSkeleton/JtSkeleton.vue';
import { useJtLayout } from '@/composables';
import type {
  JtCanAccess,
  JtMenuItem,
  JtMenuLoader,
  JtMenuSearchFilter,
  JtMenuSearchFn,
  JtMenuSearchScope,
  JtMenuSearchView,
  JtSidebarErrorSource,
} from '@/types';
import {
  filterMenuTree,
  flattenMenuLeaves,
  flattenMenuMatches,
  type MenuSearchHit,
} from '@/utils/menu.util';

const props = withDefaults(
  defineProps<{
    /** Menu items for the middle section (or use the default slot for custom content). */
    items?: JtMenuItem[];
    /** Predicate that filters which items (and children) are shown. */
    canAccess?: JtCanAccess;
    /** Component used to render items that have `to` (e.g. RouterLink). Defaults to `'a'`. */
    linkComponent?: string | Component;
    /** Current route path, used to mark the active item. */
    currentPath?: string;
    /** Collapsed (rail) state when used standalone (outside JtLayout). */
    collapsed?: boolean;
    /** Expand the rail on hover when collapsed (standalone fallback). */
    expandOnHover?: boolean;
    /**
     * Loads the menu (e.g. from an API) on mount and whenever this function changes. `items` are
     * shown until it resolves; with no `items`, a skeleton is shown.
     */
    load?: JtMenuLoader;
    /** Show the search bar above the menu. */
    searchable?: boolean;
    /** Search on the server instead of filtering the loaded items. */
    searchFn?: JtMenuSearchFn;
    /** Which levels a search matches (passed to `searchFn` as `scope`). */
    searchScope?: JtMenuSearchScope;
    /** Client-side matcher; defaults to a case-insensitive match on the label. */
    searchFilter?: JtMenuSearchFilter;
    /** Show results as the pruned tree or as a flat list with the parent path. */
    searchView?: JtMenuSearchView;
    /** Milliseconds to wait after typing before calling `searchFn`. */
    searchDebounce?: number;
    /** Shortest query (after trimming) that starts a search; shorter shows the full menu. */
    searchMinLength?: number;
    searchPlaceholder?: string;
    noResultsText?: string;
    /** Shown when `load` fails and there are no items to fall back on. */
    errorText?: string;
    /** Shown when `searchFn` fails. */
    searchErrorText?: string;
    retryText?: string;
    clearSearchText?: string;
  }>(),
  {
    items: () => [],
    linkComponent: 'a',
    collapsed: undefined,
    expandOnHover: false,
    searchable: false,
    searchScope: 'all',
    searchView: 'tree',
    searchDebounce: 300,
    searchMinLength: 1,
    searchPlaceholder: 'Search menu',
    noResultsText: 'No results',
    errorText: "Couldn't load the menu.",
    searchErrorText: 'Search failed.',
    retryText: 'Retry',
    clearSearchText: 'Clear search',
  },
);

/** The search query; bind `v-model:search` to read or set it from outside. */
const query = defineModel<string>('search', { default: '' });

const emit = defineEmits<{
  select: [item: JtMenuItem];
  /** Asks the parent to expand the rail (the search button in rail mode). */
  'update:collapsed': [value: boolean];
  /** The items returned by `load`. */
  loaded: [items: JtMenuItem[]];
  error: [error: unknown, source: JtSidebarErrorSource];
}>();

interface ErrorSlotProps {
  error: unknown;
  source: JtSidebarErrorSource;
  retry: () => void;
}

interface SearchSlotProps {
  query: string;
  setQuery: (value: string) => void;
  clear: () => void;
  searching: boolean;
}

defineSlots<{
  default?: () => unknown;
  top?: () => unknown;
  bottom?: () => unknown;
  icon?: (props: { item: JtMenuItem }) => unknown;
  search?: (props: SearchSlotProps) => unknown;
  loading?: () => unknown;
  empty?: (props: { query: string }) => unknown;
  error?: (props: ErrorSlotProps) => unknown;
}>();

const layout = useJtLayout();
const hovered = ref(false);
const searchInput = ref<HTMLInputElement | null>(null);

// Inside a JtLayout drawer (narrow screens) the sidebar always shows full labels.
const mobile = computed(() => layout?.mobile?.value ?? false);
const collapsed = computed(
  () => !mobile.value && (layout ? layout.collapsed.value : (props.collapsed ?? false)),
);
const expandOnHover = computed(() => (layout ? layout.expandOnHover.value : props.expandOnHover));
const isRail = computed(() => collapsed.value);

// Only a real hover expands the rail. A tap sends a touch pointer and no matching leave, which
// would leave the rail stuck open.
function onEnter(event: PointerEvent): void {
  if (event.pointerType === 'touch') return;
  if (collapsed.value && expandOnHover.value) hovered.value = true;
}

function onLeave(): void {
  hovered.value = false;
}

watch(collapsed, (value) => {
  if (!value) hovered.value = false;
});

function onSelect(item: JtMenuItem): void {
  emit('select', item);
  // Picking a page closes the drawer, so the page is visible straight away.
  if (mobile.value) layout?.setDrawerOpen?.(false);
}

const searchIconAttrs = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'stroke-linecap': 'round',
  'aria-hidden': 'true',
} as const;

/* Loading ------------------------------------------------------------------ */

const loadedItems = ref<JtMenuItem[] | null>(null);
// Start in the loading state so the first render shows the skeleton, not an empty menu.
const loading = ref(!!props.load);
// Wrapped, so a rejection with `undefined` still counts as an error.
const loadError = ref<{ error: unknown } | null>(null);
let loadController: AbortController | null = null;

const menuItems = computed(() => loadedItems.value ?? props.items);

/** Run `load` again. Resolves once the menu is loaded (or the load failed or was superseded). */
async function reload(): Promise<void> {
  if (!props.load) return;
  loadController?.abort();
  const controller = new AbortController();
  loadController = controller;
  loading.value = true;
  loadError.value = null;
  try {
    const items = await props.load({ signal: controller.signal });
    if (controller.signal.aborted) return;
    loadedItems.value = items;
    emit('loaded', items);
  } catch (error) {
    if (controller.signal.aborted) return;
    loadError.value = { error };
    emit('error', error, 'load');
  } finally {
    if (loadController === controller) {
      loading.value = false;
      loadController = null;
    }
  }
}

onMounted(() => {
  if (props.load) void reload();
});

watch(
  () => props.load,
  (load) => {
    if (load) {
      void reload();
      return;
    }
    loadController?.abort();
    loadController = null;
    loading.value = false;
    loadError.value = null;
    loadedItems.value = null;
  },
);

/* Search ------------------------------------------------------------------- */

const trimmedQuery = computed(() => query.value.trim());
const searchActive = computed(
  () => trimmedQuery.value.length >= Math.max(1, props.searchMinLength),
);

const serverResults = ref<JtMenuItem[] | null>(null);
const searching = ref(false);
const searchError = ref<{ error: unknown } | null>(null);
let searchTimer: ReturnType<typeof setTimeout> | undefined;
let searchController: AbortController | null = null;

function cancelServerSearch(): void {
  clearTimeout(searchTimer);
  searchTimer = undefined;
  searchController?.abort();
  searchController = null;
  searching.value = false;
}

async function runServerSearch(text: string): Promise<void> {
  if (!props.searchFn) return;
  searchController?.abort();
  const controller = new AbortController();
  searchController = controller;
  searching.value = true;
  searchError.value = null;
  try {
    const items = await props.searchFn(text, {
      signal: controller.signal,
      scope: props.searchScope,
    });
    if (controller.signal.aborted) return;
    serverResults.value = items;
  } catch (error) {
    if (controller.signal.aborted) return;
    searchError.value = { error };
    emit('error', error, 'search');
  } finally {
    if (searchController === controller) {
      searching.value = false;
      searchController = null;
    }
  }
}

watch([trimmedQuery, searchActive, () => props.searchFn, () => props.searchScope], () => {
  cancelServerSearch();
  searchError.value = null;
  if (!props.searchFn || !searchActive.value) {
    serverResults.value = null;
    return;
  }
  // Pending from the first keystroke, so the previous results show as stale while waiting.
  searching.value = true;
  const text = trimmedQuery.value;
  searchTimer = setTimeout(() => void runServerSearch(text), props.searchDebounce);
});

interface SearchResults {
  items: JtMenuItem[];
  hint?: (item: JtMenuItem) => string | undefined;
  expanded?: (item: JtMenuItem) => boolean;
}

function fromHits(hits: MenuSearchHit[]): SearchResults {
  const paths = new Map(hits.map((hit) => [hit.item, hit.path.join(' \u203a ')]));
  return { items: hits.map((hit) => hit.item), hint: (item) => paths.get(item) || undefined };
}

const results = computed<SearchResults | null>(() => {
  if (!searchActive.value) return null;

  if (props.searchFn) {
    const found = serverResults.value;
    if (!found) return null;
    if (props.searchView === 'flat') return fromHits(flattenMenuLeaves(found, props.canAccess));
    // The server already picked the matches, so open every group it returned.
    return { items: found, expanded: () => true };
  }

  const options = {
    scope: props.searchScope,
    filter: props.searchFilter,
    canAccess: props.canAccess,
  };
  if (props.searchView === 'flat') {
    return fromHits(flattenMenuMatches(menuItems.value, trimmedQuery.value, options));
  }
  const tree = filterMenuTree(menuItems.value, trimmedQuery.value, options);
  return { items: tree.items, expanded: (item) => tree.expanded.has(item) };
});

const hasResults = computed(() =>
  (results.value?.items ?? []).some(
    (item) =>
      item.type !== 'title' &&
      item.type !== 'divider' &&
      (!props.canAccess || props.canAccess(item)),
  ),
);

function setQuery(value: string): void {
  query.value = value;
}

function clearSearch(): void {
  query.value = '';
}

/** Focus the search bar, expanding the rail first when the sidebar is collapsed. */
async function focusSearch(): Promise<void> {
  if (collapsed.value) {
    if (layout) layout.setCollapsed(false);
    else emit('update:collapsed', false);
  }
  await nextTick();
  searchInput.value?.focus();
}

function clearAndFocus(): void {
  clearSearch();
  searchInput.value?.focus();
}

const searchSlotProps = computed<SearchSlotProps>(() => ({
  query: query.value,
  setQuery,
  clear: clearSearch,
  searching: searching.value,
}));

/* View state --------------------------------------------------------------- */

const showPlaceholder = computed(
  () =>
    (loading.value && menuItems.value.length === 0) ||
    (searchActive.value && !!props.searchFn && !results.value && !searchError.value),
);

const activeError = computed<ErrorSlotProps | null>(() => {
  if (searchActive.value && searchError.value) {
    return {
      error: searchError.value.error,
      source: 'search',
      retry: () => void runServerSearch(trimmedQuery.value),
    };
  }
  if (loadError.value && menuItems.value.length === 0) {
    return { error: loadError.value.error, source: 'load', retry: () => void reload() };
  }
  return null;
});

onBeforeUnmount(() => {
  loadController?.abort();
  cancelServerSearch();
});

defineExpose({ reload, focusSearch, clearSearch });
</script>
