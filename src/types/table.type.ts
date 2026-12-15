import type { ValidationRule } from './validation.type';

export type JtColumnType = 'string' | 'number' | 'date' | 'boolean' | 'select';

export type JtSortDirection = 'asc' | 'desc' | null;

export interface JtSortState {
  key: string | null;
  direction: JtSortDirection;
}

export interface JtTableColumn<T = any> {
  /** Property key on the row object. */
  key: string;
  /** Header text. */
  label: string;
  /** Drives the filter input and default formatting. Defaults to `'string'`. */
  type?: JtColumnType;
  /** Allow sorting on this column. Defaults to `true`. */
  sortable?: boolean;
  /** Allow filtering on this column. Defaults to `true`. */
  filterable?: boolean;
  /**
   * `'range'` filters a `type: 'date'` column by a start and end date instead of one exact day.
   * The filter value is then a `JtDateRange`.
   */
  filter?: 'range';
  /** Fixed column width (CSS). */
  width?: string;
  /** Options for `type: 'select'` (filter and SmartTable editing). */
  items?: unknown[];
  itemValue?: string | ((item: any) => unknown);
  itemLabel?: string | ((item: any) => string);
  /** Custom display formatter. */
  format?: (value: any, row: T) => string;
  /** Validation rules used by SmartTable editing. */
  rules?: ValidationRule<any>[];
  /** Whether the column is editable in SmartTable. Defaults to `true`. */
  editable?: boolean;
}

/** A row's `itemKey` value (or its position in `items` when it has none). */
export type JtRowKey = string | number;

/** What a server-mode `JtDataTable` asks your API for, emitted as `update:options`. */
export interface JtTableOptions {
  /** 1-based page number. */
  page: number;
  pageSize: number;
  sort: JtSortState;
  /** Filter values by column key, as the filter row holds them. */
  filters: Record<string, unknown>;
}

export interface JtTableExportOptions {
  /** `'all'` (default): every filtered row in sort order; `'selected'`: the selected rows. */
  rows?: 'all' | 'selected';
  /** Defaults to the table's `exportFilename`. */
  filename?: string;
  /** Set `false` to only return the CSV text. Defaults to `true`. */
  download?: boolean;
}

export interface JtCsvOptions {
  /** Field separator. Defaults to `','`. */
  separator?: string;
}
