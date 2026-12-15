/** Options passed to the `search` function of a `JtAutocomplete`. */
export interface JtAutocompleteSearchOptions {
  /** Aborted when a newer search starts or the component unmounts; pass it to `fetch`. */
  signal: AbortSignal;
}

/** Loads the options for a query, e.g. from your API. */
export type JtAutocompleteSearch<T = unknown> = (
  query: string,
  options: JtAutocompleteSearchOptions,
) => Promise<T[]>;
