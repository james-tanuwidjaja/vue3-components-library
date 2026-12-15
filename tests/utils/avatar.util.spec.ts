import { describe, it, expect } from 'vitest';

import { AVATAR_HUES, getAvatarHue, getInitials } from '@/utils/avatar.util';

describe('getInitials', () => {
  it('takes the first letters of the first and last words', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL');
    expect(getInitials('ada king lovelace')).toBe('AL');
    expect(getInitials('  Grace   Hopper ')).toBe('GH');
  });

  it('takes one letter from a single word, and nothing from an empty name', () => {
    expect(getInitials('Ada')).toBe('A');
    expect(getInitials('')).toBe('');
    expect(getInitials('   ')).toBe('');
    expect(getInitials(undefined)).toBe('');
    expect(getInitials(null)).toBe('');
  });

  it('skips punctuation and keeps characters outside the basic plane whole', () => {
    expect(getInitials('"Bob" (Robert) Smith')).toBe('BS');
    expect(getInitials('\u{1d49c}da Lovelace')).toBe('\u{1d49c}L');
    expect(getInitials('\u00e9lodie durand')).toBe('\u00c9D');
  });
});

describe('getAvatarHue', () => {
  it('is stable for a name, ignoring case and outer spaces', () => {
    expect(getAvatarHue('Ada Lovelace')).toBe(getAvatarHue(' ada lovelace '));
  });

  it('stays within the palette and spreads names over it', () => {
    const names = [
      'Ada',
      'Grace',
      'Alan',
      'Linus',
      'Margaret',
      'Ken',
      'Barbara',
      'Dennis',
      'Edsger',
    ];
    const hues = names.map(getAvatarHue);
    hues.forEach((hue) => expect(hue).toBeGreaterThanOrEqual(0));
    hues.forEach((hue) => expect(hue).toBeLessThan(AVATAR_HUES));
    expect(new Set(hues).size).toBeGreaterThan(3);
  });
});
