/** Semantic color of a `JtAlert`. */
export type JtAlertColor = 'info' | 'success' | 'warning' | 'danger';

/**
 * How a `JtAlert` is drawn: `tonal` (soft tinted fill), `outlined` (colored border on the
 * surface) or `filled` (solid color).
 */
export type JtAlertVariant = 'tonal' | 'outlined' | 'filled';

/** Built-in color names of `JtBadge` and `JtStatusChip`: `JtButton`'s colors plus `neutral` (grey). */
export type JtStatusColorName =
  'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'neutral';

/** Color of a `JtBadge`. */
export type JtBadgeColor = JtStatusColorName;

/**
 * Color of a `JtStatusChip`: a built-in name, or any CSS color (`'#7c3aed'`,
 * `'rgb(124 58 237)'`, `'var(--brand)'`) for statuses of your own.
 */
// `string & {}` keeps editor suggestions for the names while allowing any string.
export type JtStatusChipColor = JtStatusColorName | (string & {});

/** How a `JtStatusChip` is drawn: `tonal` (soft tinted fill), `outlined` or `filled`. */
export type JtStatusChipVariant = 'tonal' | 'outlined' | 'filled';

/** Size of a `JtBadge` or `JtStatusChip`. */
export type JtStatusSize = 'sm' | 'md';

/**
 * Built-in icon of a `JtEmptyState`: `empty` (an empty tray, for a list with nothing in it yet),
 * `search` (a magnifier, for a search or filter with no results) or `error` (a warning sign,
 * for data that failed to load).
 */
export type JtEmptyStateType = 'empty' | 'search' | 'error';

/** Size of a `JtEmptyState`: `md` for a page or card, `sm` for a table body or a small panel. */
export type JtEmptyStateSize = 'sm' | 'md';
