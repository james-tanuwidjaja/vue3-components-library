import { describe, it, expect, afterEach } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { isWeekend } from 'date-fns';

import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';

enableAutoUnmount(afterEach);

const day = (label: string) =>
  [
    ...document.querySelectorAll<HTMLButtonElement>(
      '.jt-calendar__day:not(.jt-calendar__day--outside)',
    ),
  ].find((el) => el.textContent?.trim() === label)!;

describe('JtDatePicker', () => {
  it('sets a YYYY-MM-DD value on click and closes', async () => {
    const wrapper = mount(JtDatePicker, {
      props: { modelValue: '2026-06-10' },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    day('12').click();
    await flushPromises();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026-06-12']);
    expect(wrapper.emitted('update:formatted')?.at(-1)).toEqual(['12/06/2026']);
    expect(document.querySelector('.jt-calendar')).toBeNull();
  });

  it('blocks the days disabledDate returns true for, on top of min and max', async () => {
    const wrapper = mount(JtDatePicker, {
      props: { modelValue: '2026-06-10', max: '2026-06-18', disabledDate: isWeekend },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    expect(day('12').disabled).toBe(false);
    expect(day('13').disabled).toBe(true);
    expect(day('19').disabled).toBe(true);
  });
});
