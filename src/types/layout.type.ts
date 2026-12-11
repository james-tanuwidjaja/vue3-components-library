import type { Component, Ref } from 'vue';

/** A sidebar menu entry. Extra fields (e.g. `roles`) are allowed for `canAccess` to read. */
export interface JtMenuItem {
  /** Stable key; falls back to `label` when omitted. */
  key?: string | number;
  /**
   * Entry kind. `'title'` renders a non-clickable section caption, `'divider'` a separator line.
   * Omitted (or `'item'`) is a normal clickable menu item.
   */
  type?: 'item' | 'title' | 'divider';
  label: string;
  /** Icon: a CSS class string (icon fonts) or a Vue component. */
  icon?: string | Component;
  /** Router target, rendered via the sidebar's `linkComponent`. */
  to?: string | object;
  /** Plain anchor href. */
  href?: string;
  /** Nested items (renders an expandable group). */
  children?: JtMenuItem[];
  disabled?: boolean;
  /**
   * Set to `false` to keep this item out of the sidebar's client-side search matches. Its
   * children are still searched.
   */
  searchable?: boolean;
  [extra: string]: unknown;
}

/** Predicate deciding whether a menu item is visible. */
export type JtCanAccess = (item: JtMenuItem) => boolean;

/**
 * Loads the sidebar menu, e.g. from an API. `signal` aborts when a newer load starts or the
 * sidebar unmounts; pass it to `fetch` so stale requests are cancelled.
 */
export type JtMenuLoader = (context: { signal: AbortSignal }) => Promise<JtMenuItem[]>;

/**
 * Which menu levels a search matches: `'all'` every level, `'top'` only top-level items,
 * `'children'` only items inside a group.
 */
export type JtMenuSearchScope = 'all' | 'top' | 'children';

/**
 * How search results are shown: `'tree'` keeps the hierarchy (matches with their parent groups,
 * opened), `'flat'` lists the matching destinations with their parent path as a hint.
 */
export type JtMenuSearchView = 'tree' | 'flat';

/** Client-side matcher: return `true` when `item` matches the trimmed search `query`. */
export type JtMenuSearchFilter = (item: JtMenuItem, query: string) => boolean;

/**
 * Server-side menu search. Return the matching items; nest them under their parent groups to get
 * a hierarchy (`'tree'` view) or a parent-path hint (`'flat'` view). `signal` aborts when the
 * query changes or the sidebar unmounts.
 */
export type JtMenuSearchFn = (
  query: string,
  context: { signal: AbortSignal; scope: JtMenuSearchScope },
) => Promise<JtMenuItem[]>;

/** Where a sidebar error came from: loading the menu or a server-side search. */
export type JtSidebarErrorSource = 'load' | 'search';

/** Shared layout state provided by `JtLayout` and consumed by `JtHeader` / `JtSidebar`. */
export interface JtLayoutContext {
  collapsed: Ref<boolean>;
  expandOnHover: Ref<boolean>;
  /** Opens or closes the drawer on narrow screens; collapses or expands the rail otherwise. */
  toggle: () => void;
  setCollapsed: (value: boolean) => void;
  /** `true` while the viewport is below `mobileBreakpoint` and the sidebar is a drawer. */
  mobile?: Readonly<Ref<boolean>>;
  /** Whether the drawer is open (only meaningful while `mobile` is `true`). */
  drawerOpen?: Readonly<Ref<boolean>>;
  setDrawerOpen?: (value: boolean) => void;
}
