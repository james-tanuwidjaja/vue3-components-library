import { describe, it, expect, afterEach } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import type { Component } from 'vue';

import JtAutocomplete from '@/components/JtAutocomplete/JtAutocomplete.vue';
import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import JtDateTimePicker from '@/components/JtDateTimePicker/JtDateTimePicker.vue';
import JtDateTimeRangePicker from '@/components/JtDateTimeRangePicker/JtDateTimeRangePicker.vue';
import JtSelect from '@/components/JtSelect/JtSelect.vue';
import JtTimePicker from '@/components/JtTimePicker/JtTimePicker.vue';

enableAutoUnmount(afterEach);

/**
 * The control's accessible name, as a browser computes it for these cases: `aria-labelledby`
 * (the referenced elements' text), then `aria-label`, then a `<label for>` pointing at the
 * control when it is a labelable element (an input).
 */
function accessibleName(control: HTMLElement): string {
  const labelledBy = control.getAttribute('aria-labelledby');
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .join(' ')
      .trim();
  }
  const label = control.getAttribute('aria-label');
  if (label) return label;
  if (control instanceof HTMLInputElement && control.id) {
    return document.querySelector(`label[for="${control.id}"]`)?.textContent?.trim() ?? '';
  }
  return '';
}

// [name, component, props, selector of the control that takes the name]
const fields: [string, Component, Record<string, unknown>, string][] = [
  ['JtSelect', JtSelect, { items: ['a'] }, '[role="combobox"]'],
  ['JtAutocomplete', JtAutocomplete, { items: ['a'] }, 'input[role="combobox"]'],
  ['JtDatePicker', JtDatePicker, {}, '[role="combobox"]'],
  ['JtDateTimePicker', JtDateTimePicker, {}, '[role="combobox"]'],
  ['JtDateRangePicker', JtDateRangePicker, {}, '[role="combobox"]'],
  ['JtDateTimeRangePicker', JtDateTimeRangePicker, {}, '[role="combobox"]'],
  ['JtTimePicker', JtTimePicker, {}, 'input'],
];

describe('field controls get an accessible name (useControlAria)', () => {
  it.each(fields)('%s: named by its visible label', (_name, field, props, selector) => {
    mount(field, { props: { ...props, label: 'Location' }, attachTo: document.body });
    const control = document.querySelector<HTMLElement>(selector)!;
    expect(accessibleName(control)).toBe('Location');
  });

  it.each(fields)(
    '%s: without a label, named by the aria-label passed on it',
    (_name, field, props, selector) => {
      const wrapper = mount(field, {
        props,
        attrs: { 'aria-label': 'Warehouse', class: 'extra' },
        attachTo: document.body,
      });
      const control = document.querySelector<HTMLElement>(selector)!;
      expect(accessibleName(control)).toBe('Warehouse');
      // Other attributes stay on the wrapper, and the wrapper doesn't take the aria-label.
      expect(wrapper.classes()).toContain('extra');
      expect(wrapper.attributes('aria-label')).toBeUndefined();
    },
  );

  it.each(fields)(
    '%s: aria-labelledby and aria-describedby passed on it reach the control',
    (_name, field, props, selector) => {
      mount(field, {
        props: { ...props, label: 'Ignored' },
        attrs: { 'aria-labelledby': 'heading', 'aria-describedby': 'help' },
        attachTo: document.body,
      });
      const control = document.querySelector<HTMLElement>(selector)!;
      expect(control.getAttribute('aria-labelledby')).toBe('heading');
      expect(control.getAttribute('aria-describedby')).toBe('help');
    },
  );
});
