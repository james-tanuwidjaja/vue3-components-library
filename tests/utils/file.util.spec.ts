import { describe, it, expect } from 'vitest';

import { formatFileSize, matchesAccept } from '@/utils';

describe('matchesAccept', () => {
  const pdf = { name: 'Report.PDF', type: 'application/pdf' };
  const png = { name: 'photo.png', type: 'image/png' };

  it('accepts everything without a list', () => {
    expect(matchesAccept(pdf)).toBe(true);
    expect(matchesAccept(pdf, ' ')).toBe(true);
  });

  it('matches extensions case-insensitively', () => {
    expect(matchesAccept(pdf, '.pdf')).toBe(true);
    expect(matchesAccept(png, '.pdf, .docx')).toBe(false);
  });

  it('matches MIME types and wildcards', () => {
    expect(matchesAccept(png, 'image/*')).toBe(true);
    expect(matchesAccept(pdf, 'image/*,application/pdf')).toBe(true);
    expect(matchesAccept(pdf, 'image/*')).toBe(false);
  });
});

describe('formatFileSize', () => {
  it('formats bytes for people', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(200 * 1024)).toBe('200 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB');
  });
});
