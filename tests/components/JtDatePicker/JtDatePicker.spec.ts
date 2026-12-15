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

const button = (selector: string, label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>(selector)].find(
    (el) => el.textContent?.trim() === label,
  )!;
const title = () =>
  document.querySelector('.jt-calendar__title')?.textContent?.replace(/\s+/g, ' ').trim();

async function click(element: HTMLElement) {
  element.click();
  await flushPromises();
}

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

  it('jumps to another month and year from the heading, within min and max', async () => {
    const wrapper = mount(JtDatePicker, {
      props: { modelValue: '2026-06-10', min: '2019-05-20', max: '2026-12-31' },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    await click(button('.jt-calendar__title-button', '2026'));

    const years = [...document.querySelectorAll('.jt-calendar__period')].map((el) =>
      el.textContent?.trim(),
    );
    expect(years[0]).toBe('2019');
    expect(years.at(-1)).toBe('2026');

    await click(button('.jt-calendar__period', '2019'));
    expect(button('.jt-calendar__period', 'Apr').disabled).toBe(true);
    expect(button('.jt-calendar__period', 'May').disabled).toBe(false);
    expect(button('.jt-calendar__nav', '\u2039').disabled).toBe(true);
    await click(button('.jt-calendar__period', 'May'));

    expect(title()).toBe('May 2019');
    expect(day('19').disabled).toBe(true);
    day('20').click();
    await flushPromises();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2019-05-20']);
  });

  it('greys out months that disabledDate leaves no day in', async () => {
    const wrapper = mount(JtDatePicker, {
      props: { modelValue: '2026-06-10', disabledDate: (date: Date) => date.getMonth() === 7 },
      attachTo: document.body,
    });
    await wrapper.find('.jt-field__control').trigger('click');
    await click(button('.jt-calendar__title-button', 'June'));
    expect(button('.jt-calendar__period', 'Aug').disabled).toBe(true);
    expect(button('.jt-calendar__period', 'Jun').getAttribute('aria-pressed')).toBe('true');

    // Picking the shown month again goes back to the days unchanged.
    await click(button('.jt-calendar__period', 'Jun'));
    expect(title()).toBe('June 2026');
  });
});
