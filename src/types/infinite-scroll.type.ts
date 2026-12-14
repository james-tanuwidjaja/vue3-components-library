/**
 * Where a `JtInfiniteScroll` is: waiting for the end to come into view (`idle`), waiting for
 * your `done()` (`loading`), out of items (`empty`) or after a failed load (`error`).
 */
export type JtInfiniteScrollStatus = 'idle' | 'loading' | 'empty' | 'error';

/** What you tell `done()` after a load: more may follow, nothing more, or it failed. */
export type JtInfiniteScrollResult = 'ok' | 'empty' | 'error';

/** Payload of the `load` event of `JtInfiniteScroll`. */
export interface JtInfiniteScrollLoad {
  /** Call when the load has finished. Defaults to `'ok'`. */
  done: (result?: JtInfiniteScrollResult) => void;
}
