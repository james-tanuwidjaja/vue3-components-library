import type { Component } from 'vue';

/** Color of a `JtActionMenu` action. Omitted is the regular text color. */
export type JtActionMenuColor = 'danger';

/** Where a `JtActionMenu` opens, relative to its trigger. */
export type JtActionMenuPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

/**
 * One entry of a `JtActionMenu`, given through its `items` prop or as a `<JtActionMenuItem>`
 * child (which takes the same fields as props). Extra fields are allowed and passed back in
 * the `select` event.
 */
export interface JtActionMenuAction {
  /** Identifies the action in the `select` event, e.g. `'edit'`. Also its list key. */
  value?: string | number;
  /** Text of the action. */
  label?: string;
  /** Icon: a CSS class string (icon fonts) or a Vue component. */
  icon?: string | Component;
  /** `'danger'` draws the action in red, for deleting and other destructive actions. */
  color?: JtActionMenuColor;
  /** Shown but can't be picked. */
  disabled?: boolean;
  /** Left out of the menu, e.g. an action this row or user isn't allowed to run. */
  hidden?: boolean;
  /** A separator line instead of an action; the other fields are ignored. */
  divider?: boolean;
  /** Called when the action is picked, before the `select` event. */
  onSelect?: (action: JtActionMenuAction) => void;
  [extra: string]: unknown;
}

/** Provided by `JtActionMenu` to its `JtActionMenuItem` children. */
export interface JtActionMenuContext {
  select: (action: JtActionMenuAction) => void;
}
