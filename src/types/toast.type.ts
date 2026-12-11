import type { JtButtonColor } from './common.type';

/** Where a toast appears on the screen. */
export type JtToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

/** Semantic color of a toast; the same names as `JtButton`'s `color`. */
export type JtToastColor = JtButtonColor;

/**
 * Why a toast closed:
 * - `timeout`: its `duration` ran out
 * - `close`: the user clicked its close (×) button
 * - `action`: the user clicked its action button
 * - `dismiss`: closed from code (`handle.close()`, `closeToast()`, `clearToasts()`) or pushed
 *   out by newer toasts over the provider's `max`
 */
export type JtToastCloseReason = 'timeout' | 'close' | 'action' | 'dismiss';

/** What the promise returned by `notify()` resolves with. */
export interface JtToastResult {
  reason: JtToastCloseReason;
}

/** Options for one toast. Anything left out falls back to `JtToastProvider`'s props. */
export interface JtToastOptions {
  /** Bold line above the message. */
  title?: string;
  /** Semantic color. Leave it out for a neutral toast. */
  color?: JtToastColor;
  /** Milliseconds before it closes by itself; `0` keeps it until closed. Defaults to the provider's `duration`. */
  duration?: number;
  /** Where it appears. Defaults to the provider's `position`. */
  position?: JtToastPosition;
  /** Label of an action button, e.g. `'Undo'`. Clicking it closes the toast with reason `'action'`. */
  action?: string;
  /** Show the close (×) button. Defaults to `true`. */
  closable?: boolean;
  /** Show the icon for `success`, `info`, `warning` and `danger`. Defaults to `true`. */
  icon?: boolean;
  /** Show a spinner in place of the icon, e.g. while saving. */
  loading?: boolean;
}

/** Fields `handle.update()` can change. */
export interface JtToastUpdate extends Omit<JtToastOptions, 'position'> {
  message?: string;
}

/**
 * Returned by `notify()`. Await it to learn how the toast closed, or use `close()` and
 * `update()` to change it while it is on screen.
 */
export interface JtToastHandle extends Promise<JtToastResult> {
  /** The toast's id, as used by `closeToast()`. */
  readonly id: number;
  /** Close the toast now (reason `'dismiss'`). */
  close: () => void;
  /** Change the message, color, duration and other options. The timer starts again. */
  update: (patch: JtToastUpdate) => void;
}

/** Messages for `notify.promise()`. `success` and `error` can be built from the result. */
export interface JtToastPromiseMessages<T> {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
}

type JtToastShorthand = (message: string, options?: JtToastOptions) => JtToastHandle;

/** The type of `notify()` and its shorthands. */
export interface JtNotify {
  (message: string, options?: JtToastOptions): JtToastHandle;
  /** A toast in the `success` color. */
  success: JtToastShorthand;
  /** A toast in the `info` color. */
  info: JtToastShorthand;
  /** A toast in the `warning` color. */
  warning: JtToastShorthand;
  /** A toast in the `danger` color. */
  error: JtToastShorthand;
  /**
   * Show `messages.loading` with a spinner until the promise settles, then the success or
   * error message in the same toast. Returns a promise that settles like the one you passed.
   */
  promise: <T>(
    promise: Promise<T> | (() => Promise<T>),
    messages: JtToastPromiseMessages<T>,
    options?: JtToastOptions,
  ) => Promise<T>;
}

/** A toast in the stack rendered by `<JtToastProvider />`. */
export interface JtToastEntry {
  id: number;
  message: string;
  options: JtToastOptions;
  resolve: (result: JtToastResult) => void;
}
