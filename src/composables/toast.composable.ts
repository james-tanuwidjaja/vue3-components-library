import { reactive } from 'vue';

import type {
  JtNotify,
  JtToastCloseReason,
  JtToastEntry,
  JtToastHandle,
  JtToastOptions,
  JtToastPromiseMessages,
  JtToastResult,
  JtToastUpdate,
} from '@/types';

/** The reactive list of open toasts, oldest first, rendered by `<JtToastProvider />`. */
export const toastStack = reactive<JtToastEntry[]>([]);

let sequence = 0;

function show(message: string, options: JtToastOptions = {}): JtToastHandle {
  const id = ++sequence;
  let resolve!: (result: JtToastResult) => void;
  const promise = new Promise<JtToastResult>((done) => {
    resolve = done;
  });

  toastStack.push({ id, message, options: { ...options }, resolve });

  return Object.assign(promise, {
    id,
    close: () => closeToast(id),
    update: (patch: JtToastUpdate) => updateToast(id, patch),
  });
}

/** Close the toast with the given id, resolving its promise with `reason`. */
export function closeToast(id: number, reason: JtToastCloseReason = 'dismiss'): void {
  const index = toastStack.findIndex((entry) => entry.id === id);
  if (index === -1) return;
  const [entry] = toastStack.splice(index, 1);
  entry.resolve({ reason });
}

/** Close every open toast (reason `'dismiss'`). */
export function clearToasts(): void {
  for (const entry of toastStack.splice(0, toastStack.length)) {
    entry.resolve({ reason: 'dismiss' });
  }
}

/** Change an open toast. Its timer starts again because the toast's content changed. */
export function updateToast(id: number, patch: JtToastUpdate): void {
  const entry = toastStack.find((item) => item.id === id);
  if (!entry) return;
  const { message, ...options } = patch;
  if (message !== undefined) entry.message = message;
  Object.assign(entry.options, options);
}

function shorthand(color: JtToastOptions['color']) {
  return (message: string, options: JtToastOptions = {}): JtToastHandle =>
    show(message, { color, ...options });
}

function textFor<T>(text: string | ((value: T) => string), value: T): string {
  return typeof text === 'function' ? text(value) : text;
}

async function promiseToast<T>(
  input: Promise<T> | (() => Promise<T>),
  messages: JtToastPromiseMessages<T>,
  options: JtToastOptions = {},
): Promise<T> {
  const handle = show(messages.loading, { ...options, loading: true, duration: 0 });
  try {
    const value = await (typeof input === 'function' ? input() : input);
    handle.update({
      message: textFor(messages.success, value),
      color: 'success',
      loading: false,
      duration: options.duration,
    });
    return value;
  } catch (error) {
    handle.update({
      message: textFor(messages.error, error),
      color: 'danger',
      loading: false,
      duration: options.duration,
    });
    throw error;
  }
}

/**
 * Show a toast and return a handle you can await: it resolves with `{ reason }` when the
 * toast closes. Needs `<JtToastProvider />` mounted once near the app root.
 *
 * ```ts
 * notify.success('Saved');
 *
 * const { reason } = await notify('Order deleted', { action: 'Undo' });
 * if (reason === 'action') restoreOrder();
 * ```
 */
export const notify: JtNotify = Object.assign(show, {
  success: shorthand('success'),
  info: shorthand('info'),
  warning: shorthand('warning'),
  error: shorthand('danger'),
  promise: promiseToast,
});
