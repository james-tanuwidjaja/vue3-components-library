import type { JtMoneyOptions } from './config.type';
import type { ValidationRule } from './validation.type';

export type JtColumnType = 'string' | 'number' | 'date' | 'boolean' | 'select' | 'money';

/** The filter value of a `type: 'money'` column: either end can be left open. */
export interface JtMoneyRange {
  min?: number | null;
  max?: number | null;
}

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
  /**
   * Formatting of a `type: 'money'` column. Unset keys fall back to
   * `createJt({ locale: { money } })`.
   */
  money?: JtMoneyOptions;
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
  /** Money defaults for `type: 'money'` columns, as in `createJt({ locale: { money } })`. */
  money?: JtMoneyOptions;
}

/** The second argument of `JtSmartTable`'s `save` function. */
export interface JtSmartTableSaveContext<T = any> {
  /** `true` for a row from the Add form, `false` for an edit. */
  isNew: boolean;
  /** The row as it was before the edit (`null` for a new row). */
  original: T | null;
}

/**
 * What a failed save can tell the table: `errors` by column key show on the matching cells, and
 * `message` shows on the row. Reject (or throw) with an object or `Error` that has them.
 */
export interface JtSmartTableSaveError {
  errors?: Record<string, string>;
  message?: string;
}

/** Pending changes of a `JtSmartTable`, as passed to `save-all`. */
export interface JtSmartTableChanges<T = any> {
  /** New rows, from Add, Duplicate or an import. */
  added: T[];
  /** Changed rows, with their new values. */
  updated: T[];
  /** Rows to delete, as they were saved. */
  deleted: T[];
}

/** Errors for one row of a batch: messages by column key, or one message for the row. */
export type JtRowErrors = Record<string, string> | string;

/**
 * What a failed `save-all` can tell the table: per-row errors at the same positions as in the
 * changes it got (`errors.added[2]` belongs to `changes.added[2]`), and a `message` for the table.
 */
export interface JtSmartTableBatchError {
  errors?: {
    added?: (JtRowErrors | null | undefined)[];
    updated?: (JtRowErrors | null | undefined)[];
    deleted?: (JtRowErrors | null | undefined)[];
  };
  message?: string;
}

/** A CSV line or imported row that `JtSmartTable` did not import, and why. */
export interface JtImportIssue {
  /**
   * Line number in the file (the header is line 1). For rows passed to `importRows()`, their
   * position in the array, counting from 1.
   */
  line: number;
  message: string;
}

/** The outcome of a `JtSmartTable` import. */
export interface JtImportResult {
  /** Rows added as unsaved new rows. */
  added: number;
  /** Existing rows changed by imported rows with the same key (unsaved until Save all). */
  updated: number;
  /** Lines that were skipped. */
  issues: JtImportIssue[];
  /** `true` when the user cancelled (unsaved edit kept, or updating rows declined). */
  cancelled: boolean;
}

/**
 * How `JtSmartTable` matches imported rows to its rows by `item-key`:
 * - `'upsert'`: a row with the key of an existing row updates it; the others are added.
 * - `'add'`: every row is added as a new row (a key that is already taken is dropped).
 * - `'update'`: only rows with the key of an existing row are imported; the others are skipped.
 *
 * An update changes only the columns the imported row has; the other columns keep their values.
 */
export type JtImportMode = 'upsert' | 'add' | 'update';

/** Options for `JtSmartTable`'s `importRows()` and the `apply()` of an import handler. */
export interface JtImportOptions {
  /** Defaults to the table's `import-mode`. */
  mode?: JtImportMode;
  /** Ask before updating existing rows. Defaults to `true`. */
  confirm?: boolean;
}

/** What a `JtSmartTable` import handler gets beside the rows read from the file. */
export interface JtImportContext<T = any> {
  /** The file, or the text passed to `importCsv()`. */
  source: string | Blob;
  /** Lines that could not be read (a value of the wrong type). They are not in `rows`. */
  issues: JtImportIssue[];
  /** The line number in the file of each row, at the same positions as `rows`. */
  lines: number[];
  /** The table's `import-mode`. */
  mode: JtImportMode;
  /**
   * Run the built-in import: check the rows against the column rules, match them by key and keep
   * them as unsaved changes. Pass other rows (such as changed copies) or leave it out for the rows
   * that were read; the reading issues are listed with the result.
   */
  apply: (rows?: Partial<T>[], options?: JtImportOptions) => Promise<JtImportResult>;
}

/**
 * Takes over a `JtSmartTable` import: gets the rows read from the CSV (only the columns in the
 * file, with their values typed, not yet checked against the rules) instead of the table
 * importing them. Call `context.apply()` to use the built-in import, or save them yourself.
 */
export type JtImportHandler<T = any> = (
  rows: Partial<T>[],
  context: JtImportContext<T>,
) => void | Promise<void>;

/** How `JtSmartTable` deletes: ask first (`'confirm'`), or delete at once with Undo in a toast. */
export type JtSmartTableDeleteMode = 'confirm' | 'undo';
