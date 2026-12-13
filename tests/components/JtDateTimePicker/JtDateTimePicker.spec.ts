import { describe, it, expect, afterEach } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { isWeekend } from 'date-fns';

import JtDateTimePicker from '@/components/JtDateTimePicker/JtDateTimePicker.vue';

enableAutoUnmount(afterEach);

const button = (text: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.jt-calendar button')].find(
    (el) => el.textContent?.trim() === text,
  )!;

describe('JtDateTimePicker', () => {
  it('sets a Date after OK, and blocks the days disabledDate returns true for', async () => {
    const wrapper = mount(JtDateTimePicker, {
      props: { modelValue: new Date(2026, 5, 10, 8, 30), disabledDate: isWeekend },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    expect(button('13').disabled).toBe(true);

    button('12').click();
    await flushPromises();
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    button('OK').click();
    await flushPromises();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([new Date(2026, 5, 12, 8, 30)]);
  });
});
