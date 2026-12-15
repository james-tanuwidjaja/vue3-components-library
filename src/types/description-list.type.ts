import type { JtMoneyOptions } from './config.type';
import type { JtColumnType } from './table.type';

/** One label and value in a `JtDescriptionList`. */
export interface JtDescriptionItem<T = any> {
  /** Property key on the list's `data` record; also names the item's `item-<key>` slot. */
  key: string;
  /** Label shown above (or beside) the value. */
  label: string;
  /** The value. When left out, it is read from the list's `data[key]`. */
  value?: unknown;
  /** Default formatting, as on a table column: `'date'`, `'boolean'` (Yes / No), `'select'`... */
  type?: JtColumnType;
  /** Options for `type: 'select'`: the value shows as the matching option's label. */
  items?: unknown[];
  /** Formatting for `type: 'money'`, over `createJt({ locale: { money } })`. */
  money?: JtMoneyOptions;
  itemValue?: string | ((item: any) => unknown);
  itemLabel?: string | ((item: any) => string);
  /** Custom display formatter; gets the value and the list's `data`. */
  format?: (value: any, data: T) => string;
  /** How many columns the item spans, e.g. `2` for a long address or notes. */
  span?: number;
  /** Leave the item out, e.g. for a field the user isn't allowed to see. */
  hidden?: boolean;
}

/**
 * Where a `JtDescriptionList` puts the labels: above each value (`vertical`) or in a column
 * beside them (`horizontal`).
 */
export type JtDescriptionListLayout = 'vertical' | 'horizontal';
