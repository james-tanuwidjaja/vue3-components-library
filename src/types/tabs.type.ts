import type { Component } from 'vue';

/** Identifies a tab panel; set through `JtTabPanel`'s `value` prop and bound with `v-model`. */
export type JtTabValue = string | number;

/** Where `JtTabs` puts its tab list relative to the panel content. */
export type JtTabsPlacement = 'top' | 'left' | 'right';

/** The step move passed to a `before-next` guard. */
export interface JtTabsStepChange {
  from: JtTabValue;
  to: JtTabValue;
}

/**
 * Runs before `JtTabs` moves forward from a step (linear mode), after the step's fields pass
 * validation. Return `false` (or resolve to `false`) to stay on the current step.
 */
export type JtTabsBeforeNext = (
  change: JtTabsStepChange,
) => boolean | void | Promise<boolean | void>;

/** Internal handle a `JtTabPanel` registers with its enclosing `JtTabs`. */
export interface JtTabPanelHandle {
  /** Unique id; also the panel element's id. The tab button uses `${id}-tab`. */
  id: string;
  readonly value: JtTabValue;
  readonly title: string;
  readonly icon: string | Component | undefined;
  readonly disabled: boolean;
  /** Number of fields inside the panel that currently show an error. */
  readonly errorCount: number;
  /** The panel's root element, used to keep tabs in document order. */
  readonly el: HTMLElement | null;
  /** Validate the fields inside the panel; returns `true` when all pass. */
  validate: () => boolean;
  /** Clear the validation state of the fields inside the panel. */
  resetValidation: () => void;
}

/** Tabs context shared with descendant panels via provide/inject. */
export interface JtTabsContext {
  register: (panel: JtTabPanelHandle) => void;
  unregister: (id: string) => void;
  isActive: (value: JtTabValue) => boolean;
}

/** Props of the `actions` slot of `JtTabs`. */
export interface JtTabsActionsSlotProps {
  /** Validate the current step and move to the next one (linear mode) or just move on. */
  next: () => Promise<boolean>;
  /** Move to the previous enabled tab. */
  prev: () => void;
  /** Move to a tab by value, following the same rules as clicking its tab. */
  goTo: (value: JtTabValue) => Promise<boolean>;
  active: JtTabValue | undefined;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  /** `true` while a `before-next` guard is running. */
  busy: boolean;
}
