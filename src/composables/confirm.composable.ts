import JtConfirmDialog from '@/components/internal/JtConfirmDialog.vue';
import type { JtConfirm, JtConfirmOptions } from '@/types';

import { openDialog } from './dialog.composable';

function ask(message: string, options: JtConfirmOptions = {}): Promise<boolean> {
  const { persistent = false, ...rest } = options;
  const props = {
    message,
    title: rest.title ?? 'Are you sure?',
    confirmText: rest.confirmText ?? 'Confirm',
    cancelText: rest.cancelText ?? 'Cancel',
    color: rest.color ?? 'primary',
    icon: rest.icon ?? true,
    autofocus: rest.autofocus ?? 'confirm',
    persistent,
    onConfirm: rest.onConfirm,
    requireText: rest.requireText,
    requireLabel: rest.requireLabel,
    width: rest.width,
  };
  return openDialog<boolean | undefined>(JtConfirmDialog, props, { persistent }).then(
    (value) => value === true,
  );
}

/**
 * Ask a yes/no question in a dialog. Resolves `true` when the user confirms, and `false`
 * on Cancel, the close button, Escape or a backdrop click. Needs `<JtDialogProvider />`.
 *
 * ```ts
 * if (await confirm('Discard your changes?')) router.back();
 *
 * await confirm.danger('Delete this order?', { onConfirm: () => api.deleteOrder(id) });
 * ```
 */
export const confirm: JtConfirm = Object.assign(ask, {
  danger: (message: string, options: JtConfirmOptions = {}) =>
    ask(message, { color: 'danger', confirmText: 'Delete', autofocus: 'cancel', ...options }),
});
