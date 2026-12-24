/**
 * The field a `JtFilterBar` filter shows, and what it holds: `text` (a string), `select` (the
 * item's value, or an array of them with `multiple`), `date` (`YYYY-MM-DD`), `date-range`
 * (a `JtDateRange`) or `boolean` (a checkbox: `true` or not set).
 */
export type JtFilterType = 'text' | 'select' | 'date' | 'date-range' | 'boolean';

/** One filter of a `JtFilterBar`. */
export interface JtFilterField {
  /** Name of the filter in the `v-model` object. */
  key: string;
  label: string;
  /** Defaults to `'text'`. */
  type?: JtFilterType;
  placeholder?: string;
  /** Options for `type: 'select'`. */
  items?: unknown[];
  itemValue?: string | ((item: any) => unknown);
  itemLabel?: string | ((item: any) => string);
  /** Let `type: 'select'` take more than one option. */
  multiple?: boolean;
  /** Width of the field (CSS), e.g. `'16rem'`. */
  width?: string;
}

/** The set filters of a `JtFilterBar` by key. A filter that is empty is left out. */
export type JtFilterValues = Record<string, any>;

/** A named set of filters, as kept in `v-model:saved`. The name identifies it. */
export interface JtSavedFilter {
  name: string;
  values: JtFilterValues;
}
