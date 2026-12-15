import { formatISODate, parseISODate } from './date.util';
import { formatMoney } from './money.util';
import { DEFAULT_CONFIG } from '@/constants';
import type {
  JtColumnType,
  JtCsvOptions,
  JtMoneyOptions,
  JtTableColumn,
  JtSortDirection,
} from '@/types';

const isObject = (item: unknown): item is Record<string, unknown> =>
  typeof item === 'object' && item !== null;

/** Resolve an item's value for a select-type column. */
function resolveItemValue(item: unknown, column: JtTableColumn): unknown {
  if (typeof column.itemValue === 'function') return column.itemValue(item);
  return isObject(item) ? item[column.itemValue ?? 'value'] : item;
}

/** Resolve an item's label for a select-type column. */
function resolveItemLabel(item: unknown, column: JtTableColumn): string {
  if (typeof column.itemLabel === 'function') return column.itemLabel(item);
  return isObject(item) ? String(item[column.itemLabel ?? 'label'] ?? '') : String(item);
}

/** Normalize any cell value to a comparable ISO date string (or null). */
function toISODate(value: unknown): string | null {
  if (value instanceof Date) return formatISODate(value);
  if (typeof value === 'string') {
    const parsed = parseISODate(value);
    return parsed ? formatISODate(parsed) : value;
  }
  return null;
}

/**
 * The money format of a `type: 'money'` column: its own `money` options over `defaults` (the
 * `createJt()` locale), over the built-in defaults.
 */
export function resolveMoneyOptions(
  column: Pick<JtTableColumn, 'money'>,
  defaults?: JtMoneyOptions,
): Required<JtMoneyOptions> {
  return { ...DEFAULT_CONFIG.locale.money, ...defaults, ...column.money };
}

/** Format an amount with a money format's symbol, separators and precision. */
export function formatMoneyValue(value: unknown, options: Required<JtMoneyOptions>): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num)) return String(value);
  const text = formatMoney(Math.abs(num), options);
  return `${num < 0 ? '-' : ''}${options.symbol}${text}`;
}

/**
 * Format a cell value for display based on its column type. `money` sets the defaults for
 * `type: 'money'` columns (the tables pass the `createJt()` locale).
 */
export function formatCellValue(
  value: unknown,
  column: JtTableColumn,
  row: unknown,
  money?: JtMoneyOptions,
): string {
  if (column.format) return column.format(value, row);
  if (value === null || value === undefined || value === '') return '';

  switch (column.type) {
    case 'boolean':
      return value ? 'Yes' : 'No';
    case 'date':
      return toISODate(value) ?? String(value);
    case 'money':
      return formatMoneyValue(value, resolveMoneyOptions(column, money));
    case 'select': {
      const match = column.items?.find((item) => resolveItemValue(item, column) === value);
      return match ? resolveItemLabel(match, column) : String(value);
    }
    default:
      return String(value);
  }
}

/** Whether a cell's day falls inside a `{ start, end }` filter; a missing end leaves it open. */
function isInDateRange(value: unknown, filter: Record<string, unknown>): boolean {
  const start = toISODate(filter.start);
  const end = toISODate(filter.end);
  if (!start && !end) return true;

  // Only the day counts, also for a cell holding a full timestamp.
  const day = toISODate(value)?.slice(0, 10);
  if (!day) return false;
  return (!start || day >= start) && (!end || day <= end);
}

/** Whether an amount falls inside a `{ min, max }` filter; a missing end leaves it open. */
function isInMoneyRange(value: unknown, filter: Record<string, unknown>): boolean {
  const bound = (v: unknown) => (v === null || v === undefined || v === '' ? null : Number(v));
  const min = bound(filter.min);
  const max = bound(filter.max);
  if (min === null && max === null) return true;
  if (value === null || value === undefined || value === '') return false;
  const amount = Number(value);
  if (Number.isNaN(amount)) return false;
  return (min === null || amount >= min) && (max === null || amount <= max);
}

/** Whether a row's cell value matches an active filter value for the column. */
export function matchesFilter(value: unknown, filter: unknown, type: JtColumnType): boolean {
  if (filter === null || filter === undefined || filter === '') return true;

  switch (type) {
    case 'date':
      if (isObject(filter) && !(filter instanceof Date)) return isInDateRange(value, filter);
      return toISODate(value) === toISODate(filter);
    case 'boolean':
    case 'select':
      return value === filter;
    case 'money':
      if (isObject(filter)) return isInMoneyRange(value, filter);
      return Number(value) === Number(filter);
    case 'number':
    case 'string':
    default:
      return String(value ?? '')
        .toLowerCase()
        .includes(String(filter).toLowerCase());
  }
}

/** Compare two cell values for sorting given a column type. */
export function compareValues(a: unknown, b: unknown, type: JtColumnType): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;

  if (type === 'number' || type === 'money') return Number(a) - Number(b);
  if (type === 'date') {
    const da = toISODate(a) ?? '';
    const db = toISODate(b) ?? '';
    return da < db ? -1 : da > db ? 1 : 0;
  }
  if (type === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b));
}

/** Cycle a sort direction: null -> asc -> desc -> null. */
export function nextSortDirection(current: JtSortDirection): JtSortDirection {
  if (current === null) return 'asc';
  if (current === 'asc') return 'desc';
  return null;
}

/** Quote a CSV field when needed, and neutralize text a spreadsheet would run as a formula. */
function csvField(text: string, separator: string): string {
  let value = text;
  if (/^[=+\-@\t\r]/.test(value) && Number.isNaN(Number(value))) value = `'${value}`;
  return value.includes(separator) || /["\r\n]/.test(value) || value !== value.trim()
    ? `"${value.replace(/"/g, '""')}"`
    : value;
}

/**
 * Build CSV text (RFC 4180, CRLF line ends) from table columns and rows: a header row of column
 * labels, then each row's values as the table displays them (`formatCellValue`).
 */
export function toCsv(
  columns: JtTableColumn[],
  rows: unknown[],
  options: JtCsvOptions = {},
): string {
  const separator = options.separator ?? ',';
  const line = (fields: string[]) => fields.map((f) => csvField(f, separator)).join(separator);
  const lines = [line(columns.map((c) => c.label))];
  for (const row of rows) {
    const record = (isObject(row) ? row : {}) as Record<string, unknown>;
    lines.push(line(columns.map((c) => formatCellValue(record[c.key], c, row, options.money))));
  }
  return lines.join('\r\n');
}

/** Download CSV text as a file. A byte order mark lets Excel read it as UTF-8. */
export function downloadCsv(csv: string, filename: string): void {
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Revoked on the next tick: some browsers start the download after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Parse CSV text (RFC 4180: quoted fields, `""` escapes, line breaks inside quotes, CRLF or LF)
 * into rows of fields. A leading byte order mark is dropped. Without `separator`, the first line
 * decides between `,`, `;` and a tab (spreadsheets in many locales save with `;`).
 */
export function parseCsv(text: string, options: JtCsvOptions = {}): string[][] {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const separator = options.separator ?? detectSeparator(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === '') quoted = true;
    else if (char === separator) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += char;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  // Blank lines carry no row.
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}

function detectSeparator(text: string): string {
  const firstLine = text.slice(0, text.search(/\r|\n|$/));
  const count = (char: string) => firstLine.split(char).length - 1;
  return [';', '\t'].reduce((best, char) => (count(char) > count(best) ? char : best), ',');
}

/** A CSV text read back into a cell value: the value, or `ok: false` when it doesn't fit. */
export type JtParsedCell = { ok: true; value: unknown } | { ok: false };

const escapeRe = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseMoneyText(text: string, options: Required<JtMoneyOptions>): number | null {
  const symbol = options.symbol.trim();
  let rest = text.replace(/\s/g, '');
  const negative = rest.startsWith('-');
  if (negative) rest = rest.slice(1);
  if (symbol && rest.startsWith(symbol.replace(/\s/g, '')))
    rest = rest.slice(symbol.replace(/\s/g, '').length);
  if (rest.startsWith('-')) return null;

  // As the table shows it ("1.234,50" with the column's separators) or a plain number ("1234.5").
  const t = escapeRe(options.thousands);
  const d = escapeRe(options.decimal);
  const formatted = new RegExp(`^\\d{1,3}(${t}\\d{3})*(${d}\\d+)?$|^\\d+(${d}\\d+)?$`);
  let amount: number;
  if (formatted.test(rest)) {
    const [whole, fraction] = rest.split(options.decimal);
    amount = Number(`${whole.split(options.thousands).join('')}.${fraction ?? '0'}`);
  } else if (/^\d+(\.\d+)?$/.test(rest)) amount = Number(rest);
  else return null;
  return negative ? -amount : amount;
}

/**
 * Read a CSV field back into a cell value for `column`, the reverse of `formatCellValue`:
 * numbers, money as shown or plain, ISO dates, Yes / No, and a select option's label or value.
 * An empty field is `null` (`false` for a boolean column).
 */
export function parseCellValue(
  text: string,
  column: JtTableColumn,
  money?: JtMoneyOptions,
): JtParsedCell {
  let value = text.trim();
  // Undo the quote toCsv() adds in front of text a spreadsheet would run as a formula.
  if (/^'[=+\-@\t\r]/.test(value)) value = value.slice(1);
  if (value === '') return { ok: true, value: column.type === 'boolean' ? false : null };

  switch (column.type) {
    case 'number': {
      const num = Number(value);
      return Number.isNaN(num) ? { ok: false } : { ok: true, value: num };
    }
    case 'money': {
      const amount = parseMoneyText(value, resolveMoneyOptions(column, money));
      return amount === null ? { ok: false } : { ok: true, value: amount };
    }
    case 'date': {
      const date = parseISODate(value.slice(0, 10));
      return date ? { ok: true, value: formatISODate(date) } : { ok: false };
    }
    case 'boolean': {
      const lower = value.toLowerCase();
      if (['yes', 'true', '1'].includes(lower)) return { ok: true, value: true };
      if (['no', 'false', '0'].includes(lower)) return { ok: true, value: false };
      return { ok: false };
    }
    case 'select': {
      const lower = value.toLowerCase();
      const match = (column.items ?? []).find(
        (item) =>
          resolveItemLabel(item, column).toLowerCase() === lower ||
          String(resolveItemValue(item, column)) === value,
      );
      return match === undefined
        ? { ok: false }
        : { ok: true, value: resolveItemValue(match, column) };
    }
    default:
      return { ok: true, value };
  }
}
