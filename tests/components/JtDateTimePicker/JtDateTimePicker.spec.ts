import { describe, it, expect, afterEach, vi } from 'vitest';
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

  it('keeps the time while jumping to another year', async () => {
    const wrapper = mount(JtDateTimePicker, {
      props: { modelValue: new Date(2026, 5, 10, 8, 30) },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    button('2026').click();
    await flushPromises();
    button('2030').click();
    await flushPromises();
    button('Feb').click();
    await flushPromises();
    button('14').click();
    await flushPromises();
    button('OK').click();
    await flushPromises();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([new Date(2030, 1, 14, 8, 30)]);
  });

  it('Today sets the day to today, keeps the time, and waits for OK', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 15, 14, 30));
    try {
      const wrapper = mount(JtDateTimePicker, {
        props: { modelValue: new Date(2020, 1, 3, 8, 30) },
        attachTo: document.body,
      });
      await wrapper.find('.jt-field__control').trigger('click');
      button('Today').click();
      await flushPromises();
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      expect(document.querySelector('.jt-calendar__title')?.textContent).toContain('December');
      button('OK').click();
      await flushPromises();
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([new Date(2026, 11, 15, 8, 30)]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides Today with today-button false', async () => {
    const wrapper = mount(JtDateTimePicker, {
      props: { todayButton: false },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    expect(document.querySelector('.jt-calendar__today')).toBeNull();
  });
});
