/** One link of a `JtTableOfContents`. */
export interface JtTocItem {
  /** The `id` of the element it scrolls to. */
  id: string;
  label: string;
  /** Indent level, from 1. Defaults to 1. */
  level?: number;
}
