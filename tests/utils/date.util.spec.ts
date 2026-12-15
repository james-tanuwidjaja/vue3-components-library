import { describe, it, expect } from 'vitest';

import {
  formatDate,
  parseDate,
  formatISODate,
  toDateFnsPattern,
  formatRange,
} from '@/utils/date.util';

describe('toDateFnsPattern', () => {
  it('lowercases year and day tokens', () => {
    expect(toDateFnsPattern('DD/MM/YYYY')).toBe('dd/MM/yyyy');
  });
});

describe('formatDate', () => {
  it('formats with the library date tokens', () => {
    expect(formatDate(new Date(2024, 0, 5), 'DD/MM/YYYY')).toBe('05/01/2024');
  });

  it('returns empty string for nullish input', () => {
    expect(formatDate(null, 'DD/MM/YYYY')).toBe('');
  });
});

describe('parseDate', () => {
  it('parses a DD/MM/YYYY string', () => {
    const d = parseDate('05/01/2024', 'DD/MM/YYYY');
    expect(d?.getFullYear()).toBe(2024);
    expect(d?.getMonth()).toBe(0);
    expect(d?.getDate()).toBe(5);
  });

  it('returns null for invalid input', () => {
    expect(parseDate('not-a-date', 'DD/MM/YYYY')).toBeNull();
  });
});

describe('formatISODate', () => {
  it('formats as YYYY-MM-DD', () => {
    expect(formatISODate(new Date(2024, 0, 5))).toBe('2024-01-05');
  });
});

describe('formatRange', () => {
  it('joins two dates and marks a missing one', () => {
    expect(formatRange('01/06/2026', '05/06/2026')).toBe('01/06/2026 \u2013 05/06/2026');
    expect(formatRange('01/06/2026', '')).toBe('01/06/2026 \u2013 \u2026');
    expect(formatRange('', '05/06/2026')).toBe('\u2026 \u2013 05/06/2026');
    expect(formatRange('', '')).toBe('');
  });
});
