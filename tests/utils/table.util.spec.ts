import { describe, it, expect } from 'vitest';

import {
  formatCellValue,
  matchesFilter,
  compareValues,
  nextSortDirection,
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
