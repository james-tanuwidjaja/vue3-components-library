// Leak guards: mount each component that touches globals (document/window listeners, media
// queries, timers, teleports), open it, unmount it, and check that it left nothing behind:
// every global listener removed, every IntersectionObserver disconnected, no pending timer, no teleported node in <body>, the <body>
// style (scroll lock) restored, and the component instance garbage-collected.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import v8 from 'node:v8';
import vm from 'node:vm';
import { defineComponent, h, onMounted, type Component } from 'vue';

import JtActionMenu from '@/components/JtActionMenu/JtActionMenu.vue';
import JtAutocomplete from '@/components/JtAutocomplete/JtAutocomplete.vue';
import JtCalendarView from '@/components/JtCalendarView/JtCalendarView.vue';
import JtDataTable from '@/components/JtDataTable/JtDataTable.vue';
import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import JtDateTimePicker from '@/components/JtDateTimePicker/JtDateTimePicker.vue';
import JtDateTimeRangePicker from '@/components/JtDateTimeRangePicker/JtDateTimeRangePicker.vue';
import JtDialogProvider from '@/components/JtDialogProvider/JtDialogProvider.vue';
import JtDrawer from '@/components/JtDrawer/JtDrawer.vue';
import JtFilterBar from '@/components/JtFilterBar/JtFilterBar.vue';
import JtInfiniteScroll from '@/components/JtInfiniteScroll/JtInfiniteScroll.vue';
import JtLayout from '@/components/JtLayout/JtLayout.vue';
import JtSelect from '@/components/JtSelect/JtSelect.vue';
import JtSidebar from '@/components/JtSidebar/JtSidebar.vue';
import JtTableOfContents from '@/components/JtTableOfContents/JtTableOfContents.vue';
import JtTimePicker from '@/components/JtTimePicker/JtTimePicker.vue';
import JtToast from '@/components/JtToast/JtToast.vue';
import JtToastProvider from '@/components/JtToastProvider/JtToastProvider.vue';
import JtTooltip from '@/components/JtTooltip/JtTooltip.vue';
import { clearToasts, notify } from '@/composables';
import type { JtTableColumn } from '@/types';

// Expose V8's collector at runtime, so the suite needs no `--expose-gc` flag.
v8.setFlagsFromString('--expose-gc');
const gc = vm.runInNewContext('gc') as () => void;

/* Global listener bookkeeping ------------------------------------------------------------- */

type Entry = { target: EventTarget; type: string; listener: unknown; capture: boolean };
let active: Entry[] = [];

const isCapture = (options?: boolean | AddEventListenerOptions | EventListenerOptions) =>
  typeof options === 'boolean' ? options : !!options?.capture;

const globalTargets = () => new Set<EventTarget>([document, window, document.body]);
const mediaQueries = new Set<EventTarget>();

/** A `matchMedia` stub whose lists are real EventTargets, so their listeners are tracked too. */
function matchMediaStub(query: string): MediaQueryList {
  const list = new EventTarget() as MediaQueryList;
  Object.assign(list, { media: query, matches: false, onchange: null });
  mediaQueries.add(list);
  return list;
}

/** Observers that were created and not yet disconnected. */
const liveObservers = new Set<object>();

/** An IntersectionObserver stub (jsdom has none) that reports the end as visible. */
class TrackedObserver {
  constructor(private callback: IntersectionObserverCallback) {
    liveObservers.add(this);
  }
  observe(target: Element) {
    this.callback([{ target, isIntersecting: true }] as never, this as never);
  }
  unobserve() {}
  disconnect() {
    liveObservers.delete(this);
  }
}

const originalAdd = EventTarget.prototype.addEventListener;
const originalRemove = EventTarget.prototype.removeEventListener;

beforeEach(() => {
  active = [];
  vi.stubGlobal('matchMedia', matchMediaStub);
  vi.stubGlobal('IntersectionObserver', TrackedObserver);
  // Only setTimeout: the library uses no intervals, and jsdom runs its own setInterval after a
  // focus change, which would be counted against the component.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

  // Patched by hand rather than with vi.spyOn: a spy records every call, and those records
  // would keep each listener (and the component behind it) reachable.
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (globalTargets().has(this) || mediaQueries.has(this)) {
      active.push({ target: this, type, listener, capture: isCapture(options) });
    }
    return originalAdd.call(this, type, listener, options);
  };
  EventTarget.prototype.removeEventListener = function (type, listener, options) {
    const capture = isCapture(options);
    active = active.filter(
      (entry) =>
        !(
          entry.target === this &&
          entry.type === type &&
          entry.listener === listener &&
          entry.capture === capture
        ),
    );
    return originalRemove.call(this, type, listener, options);
  };
});

afterEach(() => {
  EventTarget.prototype.addEventListener = originalAdd;
  EventTarget.prototype.removeEventListener = originalRemove;
  active = [];
  clearToasts();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  mediaQueries.clear();
  liveObservers.clear();
  document.body.innerHTML = '';
});

const describeListeners = () =>
  active.map(({ target, type }) => {
    const where =
      target === document
        ? 'document'
        : target === window
          ? 'window'
          : mediaQueries.has(target)
            ? 'matchMedia'
            : 'body';
    return `${where}:${type}`;
  });

/* Cases ----------------------------------------------------------------------------------- */

const columns: JtTableColumn[] = [
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'role', label: 'Role', type: 'select', items: ['admin', 'viewer'] },
  { key: 'joined', label: 'Joined', type: 'date', filter: 'range' },
];

interface Case {
  name: string;
  component: Component;
  props?: Record<string, unknown>;
  slots?: Record<string, () => unknown>;
  /** Put the component in its busiest state (open panel, pending timer...). */
  open?: (wrapper: VueWrapper) => Promise<void>;
}

const click = (selector: string) => async (wrapper: VueWrapper) => {
  await wrapper.find(selector).trigger('click');
  await flushPromises();
};

const cases: Case[] = [
  {
    name: 'JtAutocomplete (open, search pending)',
    component: JtAutocomplete,
    props: { search: async () => ['a', 'b'] },
    open: async (wrapper) => {
      const input = wrapper.find('input');
      await input.trigger('focus');
      await input.setValue('a');
      await flushPromises();
    },
  },
  {
    name: 'JtSelect (open)',
    component: JtSelect,
    props: { items: ['a', 'b', 'c'] },
    open: click('[role="combobox"]'),
  },
  {
    name: 'JtActionMenu (open)',
    component: JtActionMenu,
    props: { items: [{ label: 'Edit' }, { label: 'Delete' }] },
    open: click('.jt-action-menu__trigger'),
  },
  { name: 'JtDatePicker (open)', component: JtDatePicker, open: click('.jt-field__control') },
  {
    name: 'JtDateRangePicker (open)',
    component: JtDateRangePicker,
    open: click('[role="combobox"]'),
  },
  {
    name: 'JtDateTimePicker (open)',
    component: JtDateTimePicker,
    open: click('.jt-field__control'),
  },
  {
    name: 'JtDateTimeRangePicker (open)',
    component: JtDateTimeRangePicker,
    open: click('[role="combobox"]'),
  },
  {
    name: 'JtTimePicker (open)',
    component: JtTimePicker,
    open: async (wrapper) => {
      await wrapper.find('input').trigger('click');
      await flushPromises();
    },
  },
  {
    name: 'JtTooltip (shown)',
    component: JtTooltip,
    props: { text: 'Copy link' },
    slots: { default: () => h('button', 'Copy') },
    open: async (wrapper) => {
      await wrapper
        .find('.jt-tooltip__reference')
        .trigger('pointerenter', { pointerType: 'mouse' });
      await flushPromises();
    },
  },
  {
    name: 'JtSidebar (server search pending)',
    component: JtSidebar,
    props: {
      items: [{ key: 'home', label: 'Home' }],
      searchable: true,
      searchFn: () => new Promise(() => {}),
    },
    open: async (wrapper) => {
      const input = wrapper.find('input');
      if (input.exists()) await input.setValue('ho');
    },
  },
  { name: 'JtLayout (mobile breakpoint)', component: JtLayout, props: { mobileBreakpoint: 768 } },
  {
    name: 'JtDataTable (select and date-range filters)',
    component: JtDataTable,
    props: { columns, items: [{ name: 'Ada', role: 'admin', joined: new Date(2024, 0, 1) }] },
  },
  { name: 'JtDialogProvider', component: JtDialogProvider },
  {
    name: 'JtDrawer (open, modal: scroll lock and focus trap)',
    component: JtDrawer,
    props: { open: true, title: 'Customer' },
    slots: { default: () => h('input'), footer: () => h('button', 'Save') },
  },
  {
    name: 'JtDrawer (open, non-modal)',
    component: JtDrawer,
    props: { open: true, title: 'Customer', modal: false },
    slots: { default: () => h('input') },
  },
  {
    name: 'JtToastProvider (toast with a running timer)',
    component: JtToastProvider,
    open: async () => {
      notify('Saved', { duration: 5000 });
      await flushPromises();
    },
  },
  {
    name: 'JtInfiniteScroll (load pending)',
    component: JtInfiniteScroll,
    slots: { default: () => h('ul', [h('li', 'Row')]) },
  },
  {
    name: 'JtInfiniteScroll (own scroll box)',
    component: JtInfiniteScroll,
    props: { height: 200 },
  },
  {
    name: 'JtToast (running timer)',
    component: JtToast,
    props: { message: 'Saved', duration: 5000 },
  },
  {
    name: 'JtCalendarView (list of a full day open)',
    component: JtCalendarView,
    props: {
      month: '2026-12',
      maxEvents: 1,
      events: [
        { id: 1, title: 'Standup', start: '2026-12-14' },
        { id: 2, title: 'Review', start: '2026-12-14' },
      ],
    },
    open: click('.jt-month__more-button'),
  },
  {
    name: 'JtFilterBar (menu open, typed text pending)',
    component: JtFilterBar,
    props: { filters: [{ key: 'q', label: 'Search' }], saved: [] },
    open: async (wrapper) => {
      await click('.jt-filter-bar__actions button')(wrapper);
      await wrapper.find('input').setValue('ab');
    },
  },
  {
    name: 'JtTableOfContents (following a container)',
    component: JtTableOfContents,
    props: { container: 'body' },
  },
];

async function mountCase(entry: Case): Promise<VueWrapper> {
  const wrapper = mount(entry.component, {
    props: entry.props,
    slots: entry.slots,
    attachTo: document.body,
  });
  await flushPromises();
  await entry.open?.(wrapper);
  return wrapper;
}

/** Let pending microtasks and the current job finish, then collect. WeakRefs stay alive until then. */
async function collect(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setImmediate(resolve));
    gc();
  }
}

describe('mount + unmount leaves nothing behind', () => {
  it.each(cases)('$name', async (entry) => {
    const bodyBefore = document.body.childElementCount;
    const bodyStyleBefore = document.body.getAttribute('style') ?? '';

    const wrapper = await mountCase(entry);
    wrapper.unmount();
    await flushPromises();

    expect(describeListeners(), 'global listeners still attached').toEqual([]);
    expect(liveObservers.size, 'IntersectionObservers still connected').toBe(0);
    expect(vi.getTimerCount(), 'timers still pending').toBe(0);
    expect(document.body.childElementCount, 'nodes left in <body>').toBe(bodyBefore);
    // Scroll locks (a modal drawer) must give the page its overflow and padding back.
    expect(document.body.getAttribute('style') ?? '', '<body> style left changed').toBe(
      bodyStyleBefore,
    );
  });

  it.each(cases)('$name is garbage-collected', async (entry) => {
    const refs: WeakRef<object>[] = [];
    for (let i = 0; i < 10; i++) {
      const wrapper = await mountCase(entry);
      refs.push(new WeakRef(wrapper.vm.$));
      wrapper.unmount();
      await flushPromises();
      vi.clearAllTimers();
    }
    document.body.innerHTML = '';
    await collect();

    const alive = refs.filter((ref) => ref.deref() !== undefined).length;
    // A wrapper can stay reachable from test-utils for one more turn; ten of them cannot.
    expect(alive, 'instances still reachable after GC').toBeLessThanOrEqual(1);
  });

  // Proves the checks above can fail: a component that forgets its document listener is caught
  // by both the listener check and the GC check.
  it('flags a component that forgets to remove a document listener (control)', async () => {
    const Leaky = defineComponent({
      emits: ['key'],
      setup(_, { emit }) {
        // `emit` is bound to the instance, so the forgotten listener keeps the instance alive.
        const onKey = () => emit('key');
        onMounted(() => document.addEventListener('keydown', onKey));
        return () => h('div', 'leaky');
      },
    });
    const refs: WeakRef<object>[] = [];
    for (let i = 0; i < 3; i++) {
      const wrapper = mount(Leaky, { attachTo: document.body });
      refs.push(new WeakRef(wrapper.vm.$));
      wrapper.unmount();
    }
    expect(describeListeners()).toEqual([
      'document:keydown',
      'document:keydown',
      'document:keydown',
    ]);

    await collect();
    expect(refs.filter((ref) => ref.deref() !== undefined).length).toBe(3);

    for (const entry of active)
      originalRemove.call(entry.target, entry.type, entry.listener as EventListener);
  });
});
