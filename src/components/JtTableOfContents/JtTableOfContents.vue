<template>
  <nav v-if="links.length" class="jt-toc" :aria-labelledby="titleId">
    <div :id="titleId" class="jt-toc__title">
      <slot name="title">{{ title }}</slot>
    </div>
    <ul class="jt-toc__list">
      <li v-for="link in links" :key="link.id">
        <a
          class="jt-toc__link"
          :class="{ 'jt-toc__link--active': link.id === activeId }"
          :style="{ '--_level': (link.level ?? 1) - 1 }"
          :href="`#${encodeURIComponent(link.id)}`"
          :aria-current="link.id === activeId ? 'location' : undefined"
          @click="onClick($event, link)"
        >
          <slot name="item" :item="link" :active="link.id === activeId">{{ link.label }}</slot>
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

import type { JtTocItem } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The links, when you list them yourself. Left out, they are read from `container`. */
    items?: JtTocItem[];
    /**
     * Where to read the headings from: an element or a CSS selector. The list follows the
     * content when it changes. Headings without an `id` get one from their text.
     */
    container?: HTMLElement | string | null;
    /** CSS selector of the headings to list. Defaults to `'h2, h3'`. */
    headings?: string;
    /** Distance in pixels from the top of the scroll area at which a section counts as reached. */
    offset?: number;
    /** Put the section's `#id` in the address bar on a click, without a history entry. */
    updateHash?: boolean;
    title?: string;
  }>(),
  {
    items: undefined,
    container: undefined,
    headings: 'h2, h3',
    offset: 96,
    updateHash: true,
    title: 'On this page',
  },
);

const emit = defineEmits<{
  /** The section in view changed (`null` without sections). */
  'update:active': [id: string | null];
}>();

defineSlots<{
  title?: () => unknown;
  item?: (props: { item: JtTocItem; active: boolean }) => unknown;
}>();

const titleId = useId();
const found = ref<JtTocItem[]>([]);
const links = computed(() => props.items ?? found.value);
const activeId = ref<string | null>(null);

watch(activeId, (id) => emit('update:active', id));

/* Reading the headings ------------------------------------------------------------------------ */

let observer: MutationObserver | null = null;

function containerEl(): HTMLElement | null {
  const { container } = props;
  return typeof container === 'string'
    ? document.querySelector<HTMLElement>(container)
    : (container ?? null);
}

/** "Row details & more" -> "row-details-more", with a number added when it's taken. */
function newId(text: string): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'section';
  let id = base;
  for (let n = 2; document.getElementById(id); n++) id = `${base}-${n}`;
  return id;
}

function scan(): void {
  const elements = Array.from(containerEl()?.querySelectorAll<HTMLElement>(props.headings) ?? []);
  // Depths of the headings around the current one. Its indent is how many there are, so an h3
  // that comes before any h2 isn't indented.
  const parents: number[] = [];
  const next = elements.map((el): JtTocItem => {
    const depth = Number(/^H([1-6])$/.exec(el.tagName)?.[1] ?? 1);
    while (parents.length && parents[parents.length - 1] >= depth) parents.pop();
    parents.push(depth);
    const label = el.dataset.tocLabel ?? el.textContent?.trim() ?? '';
    if (!el.id) el.id = newId(label);
    return { id: el.id, label, level: parents.length };
  });
  const same =
    next.length === found.value.length &&
    next.every((link, i) => {
      const old = found.value[i];
      return link.id === old.id && link.label === old.label && link.level === old.level;
    });
  if (!same) found.value = next;
}

function observe(): void {
  observer?.disconnect();
  observer = null;
  if (props.items) return;
  scan();
  const el = containerEl();
  if (!el || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver(schedule);
  observer.observe(el, { childList: true, subtree: true, characterData: true });
}

/* The section in view ------------------------------------------------------------------------- */

/** The element that scrolls `el`, or `null` for the page itself. */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(up).overflowY)) return up;
  }
  return null;
}

/** The link that was clicked: it stays marked until its scroll ends, even if it can't reach the top. */
let clicked: string | null = null;
let lastScroll = 0;

function updateActive(): void {
  if (clicked) return;
  const targets = links.value
    .map((link) => document.getElementById(link.id))
    .filter((el) => el !== null);
  if (!targets.length) {
    activeId.value = null;
    return;
  }
  const area = scrollParent(targets[0]) ?? document.documentElement;
  const atEnd = area.scrollTop > 0 && area.scrollTop + area.clientHeight >= area.scrollHeight - 2;
  const line =
    (area === document.documentElement ? 0 : area.getBoundingClientRect().top) + props.offset;
  let current = targets[0];
  for (const el of targets) if (el.getBoundingClientRect().top <= line) current = el;
  activeId.value = (atEnd ? targets[targets.length - 1] : current).id;
}

let frame = 0;
let rescan = false;

function run(): void {
  frame = 0;
  if (rescan) scan();
  rescan = false;
  updateActive();
}

/** Content changed: read the headings again, once per frame. */
function schedule(): void {
  rescan = true;
  if (!frame) frame = requestAnimationFrame(run);
}

function onScroll(): void {
  const now = Date.now();
  // A pause in the scroll events means the scroll from the click is over.
  if (clicked && now - lastScroll > 200) clicked = null;
  lastScroll = now;
  if (!frame) frame = requestAnimationFrame(run);
}

function onClick(event: MouseEvent, link: JtTocItem): void {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const el = document.getElementById(link.id);
  if (!el) return;
  event.preventDefault();
  clicked = link.id;
  lastScroll = Date.now();
  activeId.value = link.id;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  // Keyboard and screen reader users go on from the section, as with a normal anchor.
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  // Keeps the current state, which routers store their position in.
  if (props.updateHash) {
    window.history.replaceState(window.history.state, '', `#${encodeURIComponent(link.id)}`);
  }
}

onMounted(() => {
  observe();
  updateActive();
  // Scroll events don't bubble, but they can be captured: this hears any scroll area.
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
});

watch(
  () => [props.items, props.container, props.headings],
  () => {
    clicked = null;
    observe();
    updateActive();
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  observer?.disconnect();
  if (frame) cancelAnimationFrame(frame);
  document.removeEventListener('scroll', onScroll, { capture: true });
});
</script>
