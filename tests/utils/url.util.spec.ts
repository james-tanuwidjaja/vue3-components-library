import { describe, it, expect } from 'vitest';

import { safeHref } from '@/utils';

describe('safeHref', () => {
  it.each([
    '/orders/1',
    '../up?next=javascript:x',
    '#section',
    'https://example.com/a b',
    'mailto:ada@example.com',
    'blob:https://example.com/1',
    'javascript-guide.html',
    '',
  ])('keeps %j', (url) => {
    expect(safeHref(url)).toBe(url);
  });

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    '  javascript:alert(1)',
    '\u0001javascript:alert(1)',
    'java\nscript:alert(1)',
    'java\tscript\r:alert(1)',
    'vbscript:x',
  ])('drops %j', (url) => {
    expect(safeHref(url)).toBeUndefined();
  });

  it('returns undefined without a URL', () => {
    expect(safeHref(undefined)).toBeUndefined();
    expect(safeHref(null)).toBeUndefined();
  });
});
