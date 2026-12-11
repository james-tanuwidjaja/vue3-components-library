import type { JtCanAccess, JtMenuItem, JtMenuSearchFilter, JtMenuSearchScope } from '@/types';

/** Options for the client-side menu search helpers. */
export interface MenuSearchOptions {
  scope?: JtMenuSearchScope;
  filter?: JtMenuSearchFilter;
  canAccess?: JtCanAccess;
}

/** Result of `filterMenuTree`: the pruned tree and the groups to show opened. */
export interface MenuTreeResult {
  items: JtMenuItem[];
  /** Groups that contain a match; the sidebar opens them. */
  expanded: Set<JtMenuItem>;
  /** Number of items that matched the query themselves. */
  matches: number;
}

/** A destination found by `flattenMenuMatches` / `flattenMenuLeaves`. */
export interface MenuSearchHit {
  item: JtMenuItem;
  /** Labels of the parent groups, outermost first. */
  path: string[];
}

/** Default matcher: case-insensitive substring of the label. */
export const defaultMenuFilter: JtMenuSearchFilter = (item, query) =>
  item.label.toLowerCase().includes(query.toLowerCase());

const isEntry = (item: JtMenuItem): boolean => item.type !== 'title' && item.type !== 'divider';

const hasChildren = (item: JtMenuItem): boolean => !!item.children?.length;

function inScope(scope: JtMenuSearchScope, depth: number): boolean {
  if (scope === 'top') return depth === 0;
  if (scope === 'children') return depth > 0;
  return true;
}

function accessible(items: JtMenuItem[], canAccess?: JtCanAccess): JtMenuItem[] {
  return canAccess ? items.filter((item) => canAccess(item)) : items;
}

function matchesQuery(
  item: JtMenuItem,
  query: string,
  depth: number,
  options: MenuSearchOptions,
): boolean {
  if (!isEntry(item) || item.searchable === false) return false;
  if (!inScope(options.scope ?? 'all', depth)) return false;
  return (options.filter ?? defaultMenuFilter)(item, query);
}

/**
 * Keep a section title only when an entry follows it before the next title. Dividers are dropped:
 * a filtered list has no use for them.
 */
function tidySections(items: JtMenuItem[]): JtMenuItem[] {
  return items.filter((item, index) => {
    if (item.type === 'divider') return false;
    if (item.type !== 'title') return true;
    const next = items.slice(index + 1).find((other) => other.type !== 'divider');
    return next !== undefined && next.type !== 'title';
  });
}

/**
 * Prune a menu tree to the items matching `query`, keeping their parent groups. A group that
 * matches itself keeps all its children. Items the user can't access are skipped. Leaves and
 * matching groups are returned as the original objects; parents whose children were pruned are
 * shallow copies.
 */
export function filterMenuTree(
  items: JtMenuItem[],
  query: string,
  options: MenuSearchOptions = {},
): MenuTreeResult {
  const expanded = new Set<JtMenuItem>();
  let matches = 0;

  function walk(level: JtMenuItem[], depth: number): JtMenuItem[] {
    const kept: JtMenuItem[] = [];
    for (const item of accessible(level, options.canAccess)) {
      if (!isEntry(item)) {
        if (item.type === 'title') kept.push(item);
        continue;
      }
      const selfMatch = matchesQuery(item, query, depth, options);
      const children = hasChildren(item) ? walk(item.children!, depth + 1) : [];
      const childMatch = children.some(isEntry);

      if (selfMatch) {
        matches += 1;
        kept.push(item);
        if (childMatch) expanded.add(item);
      } else if (childMatch) {
        const copy = { ...item, children };
        expanded.add(copy);
        kept.push(copy);
      }
    }
    return tidySections(kept);
  }

  return { items: walk(items, 0), expanded, matches };
}

/** Every accessible destination (item without children) under `items`, with its parent path. */
export function flattenMenuLeaves(
  items: JtMenuItem[],
  canAccess?: JtCanAccess,
  path: string[] = [],
): MenuSearchHit[] {
  const hits: MenuSearchHit[] = [];
  for (const item of accessible(items, canAccess)) {
    if (!isEntry(item)) continue;
    if (hasChildren(item)) {
      hits.push(...flattenMenuLeaves(item.children!, canAccess, [...path, item.label]));
    } else {
      hits.push({ item, path });
    }
  }
  return hits;
}

/**
 * The destinations matching `query`, as a flat list with their parent path. A group that matches
 * contributes all of its destinations. Each destination appears once.
 */
export function flattenMenuMatches(
  items: JtMenuItem[],
  query: string,
  options: MenuSearchOptions = {},
): MenuSearchHit[] {
  const hits: MenuSearchHit[] = [];
  const seen = new Set<JtMenuItem>();
  const add = (hit: MenuSearchHit): void => {
    if (seen.has(hit.item)) return;
    seen.add(hit.item);
    hits.push(hit);
  };

  function walk(level: JtMenuItem[], depth: number, path: string[]): void {
    for (const item of accessible(level, options.canAccess)) {
      if (!isEntry(item)) continue;
      const selfMatch = matchesQuery(item, query, depth, options);
      if (hasChildren(item)) {
        const childPath = [...path, item.label];
        if (selfMatch) {
          flattenMenuLeaves(item.children!, options.canAccess, childPath).forEach(add);
        }
        walk(item.children!, depth + 1, childPath);
      } else if (selfMatch) {
        add({ item, path });
      }
    }
  }

  walk(items, 0, []);
  return hits;
}

/** A piece of a label, marked when it matches the highlighted query. */
export interface HighlightPart {
  text: string;
  match: boolean;
}

/** Split `text` into parts, marking every case-insensitive occurrence of `query`. */
export function splitHighlight(text: string, query: string | undefined): HighlightPart[] {
  const needle = query?.trim().toLowerCase();
  if (!needle) return [{ text, match: false }];

  const parts: HighlightPart[] = [];
  const haystack = text.toLowerCase();
  let cursor = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    if (index > cursor) parts.push({ text: text.slice(cursor, index), match: false });
    parts.push({ text: text.slice(index, index + needle.length), match: true });
    cursor = index + needle.length;
    index = haystack.indexOf(needle, cursor);
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false });
  return parts;
}
