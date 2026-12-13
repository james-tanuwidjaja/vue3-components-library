import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';

import { createJt } from '@/plugin/create-jt';
import { useJtConfig } from '@/composables';
import type { JtLocaleOptions, JtResolvedConfig } from '@/types';

function resolveLocale(locale?: JtLocaleOptions): JtResolvedConfig['locale'] {
  let resolved!: JtResolvedConfig['locale'];
  const Reader = defineComponent({
    setup() {
      resolved = useJtConfig().locale;
      return () => h('i');
    },
  });
  mount(Reader, { global: { plugins: [createJt({ locale })] } });
  return resolved;
}

describe('createJt locale formats', () => {
  it('uses a 24-hour clock by default', () => {
    expect(resolveLocale()).toMatchObject({
      timeFormat: 'HH:mm',
      dateTimeFormat: 'DD/MM/YYYY HH:mm',
    });
  });

  it('puts timeFormat in the default dateTimeFormat too', () => {
    expect(resolveLocale({ timeFormat: 'hh:mm a', dateFormat: 'YYYY-MM-DD' })).toMatchObject({
      timeFormat: 'hh:mm a',
      dateTimeFormat: 'YYYY-MM-DD hh:mm a',
    });
  });

  it('keeps an explicit dateTimeFormat, and the default one when only dateFormat is set', () => {
    const both = resolveLocale({ timeFormat: 'hh:mm a', dateTimeFormat: 'DD MMM HH:mm' });
    expect(both.dateTimeFormat).toBe('DD MMM HH:mm');
    expect(resolveLocale({ dateFormat: 'YYYY-MM-DD' }).dateTimeFormat).toBe('DD/MM/YYYY HH:mm');
  });
});
