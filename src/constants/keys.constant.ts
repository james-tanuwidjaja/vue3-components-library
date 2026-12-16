import type { InjectionKey } from 'vue';

import type {
  JtResolvedConfig,
  JtFormContext,
  JtDialogContext,
  JtLayoutContext,
  JtTabsContext,
  JtActionMenuContext,
} from '@/types';

/** Injection key for the resolved library configuration provided by `createJt()`. */
export const JT_CONFIG_KEY: InjectionKey<JtResolvedConfig> = Symbol('jt-config');

/** Injection key for the enclosing `JtForm` context. */
export const JT_FORM_KEY: InjectionKey<JtFormContext> = Symbol('jt-form');

/** Injection key for the active dialog context (provided to components opened via openDialog). */
export const JT_DIALOG_KEY: InjectionKey<JtDialogContext> = Symbol('jt-dialog');

/** Injection key for the layout context (provided by JtLayout, consumed by JtHeader/JtSidebar). */
export const JT_LAYOUT_KEY: InjectionKey<JtLayoutContext> = Symbol('jt-layout');

/** Injection key for the tabs context (provided by JtTabs, consumed by JtTabPanel). */
export const JT_TABS_KEY: InjectionKey<JtTabsContext> = Symbol('jt-tabs');

/** Injection key for the action menu context (provided by JtActionMenu, consumed by JtActionMenuItem). */
export const JT_ACTION_MENU_KEY: InjectionKey<JtActionMenuContext> = Symbol('jt-action-menu');

/** What a popover offers to the popovers opened from inside its panel. */
export interface JtPopoverParent {
  /** Treat clicks that `contains` recognizes as inside the panel. Returns the function to undo it. */
  addNested: (contains: (target: Node) => boolean) => () => void;
}

/** Injection key for the enclosing popover, so nested panels don't close it. */
export const JT_POPOVER_KEY: InjectionKey<JtPopoverParent> = Symbol('jt-popover');

/**
 * Injection key for the overlay layer a component renders in: each dialog and drawer provides a
 * getter for its z-index. Popovers and tooltips teleport to the body, so they read it to open
 * above that layer instead of under it.
 */
export const JT_LAYER_KEY: InjectionKey<() => number> = Symbol('jt-layer');
