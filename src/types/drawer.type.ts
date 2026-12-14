/** Edge of the screen a `JtDrawer` slides in from. */
export type JtDrawerSide = 'left' | 'right';

/**
 * Why a `JtDrawer` is closing: its × button (`close`), a click on the dimmed page (`backdrop`),
 * the Esc key (`escape`), or the `close()` method and the footer slot's `close` (`api`).
 */
export type JtDrawerCloseReason = 'close' | 'backdrop' | 'escape' | 'api';

/**
 * Called before a `JtDrawer` closes itself. Return `false` (or a promise of `false`) to keep it
 * open, e.g. after asking about unsaved changes with `confirm()`.
 */
export type JtDrawerBeforeClose = (reason: JtDrawerCloseReason) => boolean | Promise<boolean>;
