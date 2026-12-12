/** How `JtActionBar` lines up its buttons: at the start, at the end, or spread across the bar. */
export type JtActionBarAlign = 'start' | 'end' | 'between';

/** Look of a `JtCard`: a border (`outlined`), a shadow (`elevated`) or neither (`flat`). */
export type JtCardVariant = 'outlined' | 'elevated' | 'flat';

/** Inner spacing of a `JtCard`. `none` lets a table or list reach the card's edges. */
export type JtCardPadding = 'none' | 'sm' | 'md';

/** One link in a `JtPageHeader`'s breadcrumbs. The last one is the current page. */
export interface JtBreadcrumb {
  label: string;
  /** Router target, rendered through the header's `linkComponent` (e.g. `RouterLink`). */
  to?: string | object;
  /** Plain anchor href, used when there is no `to`. */
  href?: string;
}
