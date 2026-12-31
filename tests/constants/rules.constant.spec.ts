import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtMoneyField from '@/components/JtMoneyField/JtMoneyField.vue';
import JtNumberField from '@/components/JtNumberField/JtNumberField.vue';
import JtTextField from '@/components/JtTextField/JtTextField.vue';
import JtTimePicker from '@/components/JtTimePicker/JtTimePicker.vue';
import { email, max, maxLength, min, minLength, numeric, pattern, required } from '@/constants';
import type { ValidationRule } from '@/types';

describe('rule helpers at runtime', () => {
  it('min() lets an empty value pass and fails below the bound with the message', () => {
    const rule = min(1, 'Too small');
    expect(rule(null)).toBe(true);
    expect(rule(undefined)).toBe(true);
    expect(rule(1)).toBe(true);
    expect(rule(5)).toBe(true);
    expect(rule(0.5)).toBe('Too small');
    expect(min(18)(17)).toBe('Must be at least 18');
  });

  it('max() lets an empty value pass and fails above the bound with the message', () => {
    const rule = max(10, 'Too big');
    expect(rule(null)).toBe(true);
    expect(rule(10)).toBe(true);
    expect(rule(11)).toBe('Too big');
    expect(max(3)(4)).toBe('Must be at most 3');
  });

  it('minLength() and maxLength() check strings and arrays, and let empty pass', () => {
    expect(minLength(2)(null)).toBe(true);
    expect(minLength(2)('')).toBe(true);
    expect(minLength(2)('a')).toBe('Must be at least 2 characters');
    expect(minLength(2, 'Pick two')(['a'])).toBe('Pick two');
    expect(maxLength(2)('abc')).toBe('Must be at most 2 characters');
    expect(maxLength(2)(['a', 'b'])).toBe(true);
    expect(maxLength(2)(undefined)).toBe(true);
  });

  it('email(), pattern() and numeric() let empty pass and fail with the message', () => {
    expect(email()(null)).toBe(true);
    expect(email()('ada@example.com')).toBe(true);
    expect(email()('ada')).toBe('Must be a valid email address');
    expect(pattern(/^\d{2}:\d{2}$/)(null)).toBe(true);
    expect(pattern(/^\d{2}:\d{2}$/)('09:30')).toBe(true);
    expect(pattern(/^\d{2}:\d{2}$/, 'Use HH:mm')('9.30')).toBe('Use HH:mm');
    expect(numeric()('')).toBe(true);
    expect(numeric()('abc')).toBe('Must be a number');
  });

  it('email() needs a dot inside the domain', () => {
    for (const ok of ['a@b.co', 'a@b.c.d', 'a@..b', 'a@b..']) expect(email()(ok)).toBe(true);
    for (const bad of ['a@b', 'a@.b', 'a@b.', 'a@b@c.d', 'a b@c.d', '@b.co']) {
      expect(email()(bad)).toBe('Must be a valid email address');
    }
  });

  it('email() stays fast on a long text made to slow it down', () => {
    const start = performance.now();
    expect(email()(`a@${'.'.repeat(100_000)}@`)).not.toBe(true);
    // Milliseconds now; more than ten seconds with a pattern that backtracks.
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('required() rejects empty values only', () => {
    expect(required()(null)).toBe('This field is required');
    expect(required()([])).toBe('This field is required');
    expect(required()(0)).toBe(true);
  });
});

// `npm run typecheck` checks this file: each line below fails to compile if a helper's type
// stops fitting the fields it is documented with.
describe('rule helper types', () => {
  it('fit the rules prop of every field they are documented with', () => {
    const numberRules: ValidationRule<number | null>[] = [required(), min(1), max(10), numeric()];
    const textRules: ValidationRule<string>[] = [
      required(),
      minLength(2),
      maxLength(5),
      email(),
      pattern(/x/),
    ];
    const dateRules: ValidationRule<string | null>[] = [required(), pattern(/^2026-/)];
    const listRules: ValidationRule<unknown[]>[] = [minLength(1), maxLength(3)];

    // @ts-expect-error -- a number rule doesn't fit a text field.
    const wrong: ValidationRule<string>[] = [min(1)];

    expect([numberRules, textRules, dateRules, listRules, wrong].flat()).toHaveLength(14);
  });

  it('can be passed to the fields without a cast', () => {
    const fields = [
      mount(JtNumberField, { props: { modelValue: null, rules: [min(1), max(10)] } }),
      mount(JtMoneyField, { props: { modelValue: null, rules: [min(0.01)] } }),
      mount(JtTextField, { props: { modelValue: '', rules: [minLength(2), email()] } }),
      mount(JtDatePicker, { props: { modelValue: null, rules: [pattern(/^2026-/)] } }),
      mount(JtTimePicker, { props: { modelValue: null, rules: [pattern(/^0\d:/)] } }),
    ];
    for (const field of fields) {
      expect(field.exists()).toBe(true);
      field.unmount();
    }
  });

  it('JtNumberField shows the min() message for a value below the bound', async () => {
    const wrapper = mount(JtNumberField, {
      props: { modelValue: 0, rules: [min(1, 'At least 1')] },
    });
    await wrapper.find('input').trigger('blur');
    expect(wrapper.find('.jt-field__message--error').text()).toBe('At least 1');
    wrapper.unmount();
  });
});
