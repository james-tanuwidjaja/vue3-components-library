import type { Component } from 'vue';
import type { JtButtonColor } from './common.type';

export interface JtDialogOptions {
  /** When true, backdrop click and Escape do not close the dialog. */
  persistent?: boolean;
}

export interface JtDialogEntry {
  id: number;
  component: Component;
  props: Record<string, unknown>;
  resolve: (value: unknown) => void;
  options: JtDialogOptions;
}

/** Per-dialog context provided to the opened component (via `useDialog()`). */
export interface JtDialogContext {
  id: number;
  /** Resolve the `openDialog()` promise with `value` and close this dialog. */
  close: (value?: unknown) => void;
}

/** Options for `confirm()`. */
export interface JtConfirmOptions {
  /** Dialog title. Defaults to `'Are you sure?'`. */
  title?: string;
  /** Label of the confirm button. Defaults to `'Confirm'` (`'Delete'` for `confirm.danger()`). */
  confirmText?: string;
  /** Label of the cancel button. Defaults to `'Cancel'`. */
  cancelText?: string;
  /** Color of the confirm button and the icon. Defaults to `'primary'` (`'danger'` for `confirm.danger()`). */
  color?: JtButtonColor;
  /** Show the icon for `success`, `info`, `warning` and `danger` next to the title. Defaults to `true`. */
  icon?: boolean;
  /**
   * Runs when the user confirms. While its promise is pending the confirm button shows a
   * spinner and the dialog can't be closed; if it throws, the dialog stays open and shows
   * the error, so the user can retry or cancel.
   */
  onConfirm?: () => unknown;
  /** Text the user must type before the confirm button is enabled, e.g. a record's name. */
  requireText?: string;
  /** Label of the field for `requireText`. Defaults to `Type "<requireText>" to confirm`. */
  requireLabel?: string;
  /** Which button has focus when the dialog opens. Defaults to `'confirm'` (`'cancel'` for `confirm.danger()`). */
  autofocus?: 'confirm' | 'cancel';
  /** When true, backdrop click and Escape don't close the dialog. */
  persistent?: boolean;
  /** Max width (CSS). */
  width?: string;
}

/** The type of `confirm()` and `confirm.danger()`. */
export interface JtConfirm {
  (message: string, options?: JtConfirmOptions): Promise<boolean>;
  /** A confirm for deletes: danger color, a `'Delete'` button, and focus starts on Cancel. */
  danger: (message: string, options?: JtConfirmOptions) => Promise<boolean>;
}
