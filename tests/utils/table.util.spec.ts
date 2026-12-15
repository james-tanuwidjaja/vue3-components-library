import { describe, it, expect } from 'vitest';

import {
  formatCellValue,
  matchesFilter,
  compareValues,
  nextSortDirection,
  parseCellValue,
  parseCsv,
  resolveMoneyOptions,
  toCsv,
} from '@/utils/table.util';
import type { JtTableColumn } from '@/types';

const statusCol: JtTableColumn = {
  key: 'status',
  label: 'Status',
  type: 'select',
  items: [
    { label: 'Active', value: 1 },
    { label: 'Inactive', value: 0 },
  ],
};

describe('formatCellValue', () => {
  it('formats booleans as Yes/No', () => {
    const col: JtTableColumn = { key: 'active', label: 'Active', type: 'boolean' };
    expect(formatCellValue(true, col, {})).toBe('Yes');
    expect(formatCellValue(false, col, {})).toBe('No');
  });

  it('resolves select labels from value', () => {
    expect(formatCellValue(1, statusCol, {})).toBe('Active');
    expect(formatCellValue(0, statusCol, {})).toBe('Inactive');
  });

  it('uses a custom formatter when provided', () => {
    const col: JtTableColumn = { key: 'price', label: 'Price', format: (v) => `$${v}` };
    expect(formatCellValue(10, col, {})).toBe('$10');
  });
});

describe('matchesFilter', () => {
  it('does substring match for string/number', () => {
    expect(matchesFilter('Hello', 'ell', 'string')).toBe(true);
    expect(matchesFilter(12345, '234', 'number')).toBe(true);
    expect(matchesFilter('Hello', 'xyz', 'string')).toBe(false);
  });

  it('matches select/boolean by exact value', () => {
    expect(matchesFilter(1, 1, 'select')).toBe(true);
    expect(matchesFilter(true, false, 'boolean')).toBe(false);
  });

  it('passes through when the filter is empty', () => {
    expect(matchesFilter('anything', '', 'string')).toBe(true);
    expect(matchesFilter('anything', null, 'select')).toBe(true);
  });

  it('matches a date range by day, both ends included', () => {
    const range = { start: '2026-06-01', end: '2026-06-10' };
    expect(matchesFilter('2026-06-01', range, 'date')).toBe(true);
    expect(matchesFilter(new Date(2026, 5, 10, 23, 30), range, 'date')).toBe(true);
    expect(matchesFilter('2026-06-10T08:00:00', range, 'date')).toBe(true);
    expect(matchesFilter('2026-06-11', range, 'date')).toBe(false);
    expect(matchesFilter(null, range, 'date')).toBe(false);
  });

  it('leaves a date range open at a missing end, and still matches one exact day', () => {
    expect(matchesFilter('2026-06-11', { start: '2026-06-01', end: null }, 'date')).toBe(true);
    expect(matchesFilter('2026-06-11', { start: null, end: null }, 'date')).toBe(true);
    expect(matchesFilter('2026-06-11', '2026-06-11', 'date')).toBe(true);
    expect(matchesFilter('2026-06-11', '2026-06-12', 'date')).toBe(false);
  });
});

describe('compareValues', () => {
  it('compares numbers numerically', () => {
    expect(compareValues(2, 10, 'number')).toBeLessThan(0);
  });

  it('compares strings alphabetically', () => {
    expect(compareValues('b', 'a', 'string')).toBeGreaterThan(0);
  });
});

describe('nextSortDirection', () => {
  it('cycles null -> asc -> desc -> null', () => {
    expect(nextSortDirection(null)).toBe('asc');
    expect(nextSortDirection('asc')).toBe('desc');
    expect(nextSortDirection('desc')).toBe(null);
  });
});

describe('toCsv', () => {
  const cols: JtTableColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'note', label: 'Note, long' },
    { key: 'active', label: 'Active', type: 'boolean' },
  ];

  it('writes a header row and the displayed values, CRLF separated', () => {
    expect(toCsv(cols, [{ name: 'Ann', note: null, active: true }])).toBe(
      'Name,"Note, long",Active\r\nAnn,,Yes',
    );
  });

  it('quotes separators, quotes, line breaks and edge spaces', () => {
    const csv = toCsv(cols.slice(0, 1), [
      { name: 'a,b' },
      { name: 'say "hi"' },
      { name: 'two\nlines' },
      { name: ' pad' },
    ]);
    expect(csv.split('\r\n').slice(1)).toEqual(['"a,b"', '"say ""hi"""', '"two\nlines"', '" pad"']);
  });

  it('neutralizes formulas but keeps negative numbers', () => {
    const csv = toCsv(cols.slice(0, 1), [{ name: '=SUM(A1)' }, { name: '@x' }, { name: '-12.5' }]);
    expect(csv.split('\r\n').slice(1)).toEqual(["'=SUM(A1)", "'@x", '-12.5']);
  });

  it('takes a custom separator and the column formatter', () => {
    const csv = toCsv(
      [
        { key: 'a', label: 'A' },
        { key: 'b', label: 'B', format: (v) => `#${v}` },
      ],
      [{ a: 'x;y', b: 1 }],
      { separator: ';' },
    );
    expect(csv).toBe('A;B\r\n"x;y";#1');
  });
});

describe('money columns', () => {
  const money: JtTableColumn = { key: 'amount', label: 'Amount', type: 'money' };

  it('formats with the built-in defaults, the given locale and the column options', () => {
    expect(formatCellValue(1234.5, money, {})).toBe('1.234,50');
    expect(formatCellValue(-5, money, {}, { symbol: 'Rp ', precision: 0 })).toBe('-Rp 5');
    const usd = { ...money, money: { symbol: '$', thousands: ',', decimal: '.' } };
    expect(formatCellValue(1000, usd, {}, { symbol: 'Rp ' })).toBe('$1,000.00');
    expect(formatCellValue(null, money, {})).toBe('');
  });

  it('resolves column options over the locale and the built-in defaults', () => {
    expect(resolveMoneyOptions({ money: { precision: 0 } }, { symbol: '$' })).toEqual({
      symbol: '$',
      thousands: '.',
      decimal: ',',
      precision: 0,
    });
  });

  it('filters by a min and max amount, either end open', () => {
    expect(matchesFilter(50, { min: 10, max: 100 }, 'money')).toBe(true);
    expect(matchesFilter(5, { min: 10 }, 'money')).toBe(false);
    expect(matchesFilter(500, { max: 100 }, 'money')).toBe(false);
    expect(matchesFilter(null, { min: 0 }, 'money')).toBe(false);
    expect(matchesFilter(null, { min: null, max: null }, 'money')).toBe(true);
  });

  it('sorts numerically', () => {
    expect(compareValues(9, 10, 'money')).toBeLessThan(0);
  });

  it('exports money cells as shown, with the given locale', () => {
    expect(toCsv([money], [{ amount: 1500 }], { money: { symbol: '$' } })).toBe(
      'Amount\r\n"$1.500,00"',
    );
  });
});

describe('parseCsv', () => {
  it('reads quotes, escaped quotes, line breaks in quotes and CRLF', () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\n"two\nlines",z\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'say "hi"'],
      ['two\nlines', 'z'],
    ]);
  });

  it('drops a byte order mark and blank lines, and detects ; and tab', () => {
    expect(parseCsv('\uFEFFa;b\n\n1;2')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
    expect(parseCsv('a\tb\n1\t2')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
    expect(parseCsv('a;b', { separator: ',' })).toEqual([['a;b']]);
  });

  it('reads back what toCsv writes', () => {
    const columns: JtTableColumn[] = [{ key: 'n', label: 'Note' }];
    const rows = [{ n: 'a, "b"' }, { n: '=SUM(A1)' }];
    const [, ...lines] = parseCsv(toCsv(columns, rows));
    expect(lines.map((l) => parseCellValue(l[0], columns[0]))).toEqual([
      { ok: true, value: 'a, "b"' },
      { ok: true, value: '=SUM(A1)' },
    ]);
  });
});

describe('parseCellValue', () => {
  const col = (type: JtTableColumn['type'], extra: Partial<JtTableColumn> = {}): JtTableColumn => ({
    key: 'k',
    label: 'K',
    type,
    ...extra,
  });

  it('reads numbers, dates and booleans', () => {
    expect(parseCellValue('42.5', col('number'))).toEqual({ ok: true, value: 42.5 });
    expect(parseCellValue('x', col('number'))).toEqual({ ok: false });
    expect(parseCellValue('2026-06-01', col('date'))).toEqual({ ok: true, value: '2026-06-01' });
    expect(parseCellValue('01/06/2026', col('date'))).toEqual({ ok: false });
    expect(parseCellValue('Yes', col('boolean'))).toEqual({ ok: true, value: true });
    expect(parseCellValue('0', col('boolean'))).toEqual({ ok: true, value: false });
    expect(parseCellValue('', col('boolean'))).toEqual({ ok: true, value: false });
    expect(parseCellValue('maybe', col('boolean'))).toEqual({ ok: false });
    expect(parseCellValue(' ', col('string'))).toEqual({ ok: true, value: null });
  });

  it('reads money as shown or as a plain number', () => {
    const money = col('money', { money: { symbol: 'Rp ' } });
    expect(parseCellValue('Rp 1.234,50', money)).toEqual({ ok: true, value: 1234.5 });
    expect(parseCellValue('-Rp 1.000,00', money)).toEqual({ ok: true, value: -1000 });
    expect(parseCellValue('1234.5', money)).toEqual({ ok: true, value: 1234.5 });
    expect(parseCellValue('12abc', money)).toEqual({ ok: false });
  });

  it('reads a select option by label or value', () => {
    expect(parseCellValue('active', statusCol)).toEqual({ ok: true, value: 1 });
    expect(parseCellValue('0', statusCol)).toEqual({ ok: true, value: 0 });
    expect(parseCellValue('Gone', statusCol)).toEqual({ ok: false });
  });
});
