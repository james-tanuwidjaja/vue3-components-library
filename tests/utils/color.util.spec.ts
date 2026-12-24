import { describe, it, expect } from 'vitest';

import { toCssColor } from '@/utils/color.util';

describe('toCssColor', () => {
  it('maps theme color names to tokens and keeps other colors', () => {
    expect(toCssColor('success')).toBe('var(--color-jt-success)');
    expect(toCssColor('#7c3aed')).toBe('#7c3aed');
  });
});
