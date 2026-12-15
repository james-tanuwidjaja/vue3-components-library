import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, nextTick, reactive, ref } from 'vue';
import { isWeekend } from 'date-fns';

import JtDateRangePicker from '@/components/JtDateRangePicker/JtDateRangePicker.vue';
import JtForm from '@/components/JtForm/JtForm.vue';
import type { JtDateRange } from '@/types';

enableAutoUnmount(afterEach);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 5, 10, 9, 0)); // Wednesday 10 June 2026
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(JtDateRangePicker, {
    props: {
      'onUpdate:modelValue': (modelValue: JtDateRange | null) => wrapper.setProps({ modelValue }),
      ...props,
    },
    attachTo: document.body,
  });
  return wrapper;
}

async function open(wrapper: ReturnType<typeof mountPicker>) {
  await wrapper.find('[role="combobox"]').trigger('click');
  await flushPromises();
}

const panel = () => document.querySelector('[role="dialog"]');
const day = (date: string) => document.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)!;
const months = () =>
  [...document.querySelectorAll('.jt-calendar__title')].map((el) =>
    el.textContent?.replace(/\s+/g, ' ').trim(),
  );
const titleButton = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.jt-calendar__title-button')].find(
    (el) => el.textContent?.trim() === label,
  )!;
const titleButtons = () => [
  ...document.querySelectorAll<HTMLButtonElement>('.jt-calendar__title-button'),
];
const period = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.jt-calendar__period')].find(
    (el) => el.textContent?.trim() === label,
  )!;
const inRange = () =>
  [...document.querySelectorAll<HTMLElement>('.jt-range__cell--in button')].map(
    (el) => el.dataset.date,
  );
const preset = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.jt-range__preset')].find(
    (el) => el.textContent?.trim() === label,
  )!;

async function click(element: HTMLElement) {
  element.click();
  await flushPromises();
}

async function press(key: string) {
  // Vue skips a bubbling event that isn't newer than the handler, so the clock can't stand still.
  vi.setSystemTime(Date.now() + 1);
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await flushPromises();
}

describe('JtDateRangePicker', () => {
  it('sets the range and closes on the second click', async () => {
    const wrapper = mountPicker();
    await open(wrapper);
    expect(months()).toEqual(['June 2026', 'July 2026']);

    await click(day('2026-06-12'));
    expect(wrapper.props('modelValue')).toBeNull();
    await click(day('2026-07-03'));

    expect(wrapper.props('modelValue')).toEqual({ start: '2026-06-12', end: '2026-07-03' });
    expect(panel()).toBeNull();
    expect(wrapper.find('[role="combobox"]').text()).toBe('12/06/2026 \u2013 03/07/2026');
    expect(document.activeElement).toBe(wrapper.find('[role="combobox"]').element);
  });

  it('puts the days in order, and takes the same day twice as one day', async () => {
    const wrapper = mountPicker();
    await open(wrapper);
    await click(day('2026-06-12'));
    await click(day('2026-06-09'));
    expect(wrapper.props('modelValue')).toEqual({ start: '2026-06-09', end: '2026-06-12' });

    await open(wrapper);
    await click(day('2026-06-15'));
    await click(day('2026-06-15'));
    expect(wrapper.props('modelValue')).toEqual({ start: '2026-06-15', end: '2026-06-15' });
  });

  it('previews the range under the mouse after the first click', async () => {
    const wrapper = mountPicker();
    await open(wrapper);
    await click(day('2026-06-12'));
    day('2026-06-14').dispatchEvent(new MouseEvent('mouseenter'));
    await flushPromises();
    expect(inRange()).toEqual(['2026-06-12', '2026-06-13', '2026-06-14']);
  });

  it('keeps the value when it is closed between the clicks', async () => {
    const value = { start: '2026-06-01', end: '2026-06-02' };
    const wrapper = mountPicker({ modelValue: value });
    await open(wrapper);
    await click(day('2026-06-12'));
    await press('Escape');
    expect(panel()).toBeNull();
    expect(wrapper.props('modelValue')).toEqual(value);

    await open(wrapper);
    expect(inRange()).toEqual(['2026-06-01', '2026-06-02']);
  });

  it('binds two separate values', async () => {
    const wrapper = mountPicker({
      start: '2026-06-01',
      end: null,
      'onUpdate:start': (start: string | null) => wrapper.setProps({ start }),
      'onUpdate:end': (end: string | null) => wrapper.setProps({ end }),
    });
    expect(wrapper.find('[role="combobox"]').text()).toBe('01/06/2026 \u2013 \u2026');

    await open(wrapper);
    await click(day('2026-06-05'));
    await click(day('2026-06-08'));
    expect(wrapper.props()).toMatchObject({ start: '2026-06-05', end: '2026-06-08' });
  });

  it('clears every binding without opening', async () => {
    const wrapper = mountPicker({
      modelValue: { start: '2026-06-01', end: '2026-06-02' },
      clearable: true,
    });
    await wrapper.find('[aria-label="Clear"]').trigger('click');
    expect(wrapper.props('modelValue')).toBeNull();
    expect(wrapper.emitted('update:start')?.at(-1)).toEqual([null]);
    expect(wrapper.emitted('update:end')?.at(-1)).toEqual([null]);
    expect(panel()).toBeNull();
  });

  it('counts a half-filled range as empty for the rules', async () => {
    const rule = vi.fn((value: JtDateRange | null) => !!value || 'Pick a period');
    const wrapper = mountPicker({ start: '2026-06-01', rules: [rule] });
    await open(wrapper);
    await press('Escape');
    expect(rule).toHaveBeenLastCalledWith(null);
    expect(wrapper.find('[role="alert"]').text()).toBe('Pick a period');

    await wrapper.setProps({ end: '2026-06-05' });
    await flushPromises();
    expect(rule).toHaveBeenLastCalledWith({ start: '2026-06-01', end: '2026-06-05' });
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it('disables days outside min and max, and shows the months that have days to pick', async () => {
    const wrapper = mountPicker({ min: '2026-05-05', max: new Date(2026, 5, 10, 9) });
    await open(wrapper);
    expect(months()).toEqual(['May 2026', 'June 2026']);
    expect(day('2026-05-04').disabled).toBe(true);
    expect(day('2026-05-05').disabled).toBe(false);
    expect(day('2026-06-10').disabled).toBe(false);
    expect(day('2026-06-11').disabled).toBe(true);
  });

  it('keeps the length between min-days and max-days while picking', async () => {
    const wrapper = mountPicker({ minDays: 3, maxDays: 5 });
    await open(wrapper);
    expect(day('2026-06-25').disabled).toBe(false);

    await click(day('2026-06-12'));
    const enabled = [...document.querySelectorAll<HTMLButtonElement>('[data-date]')]
      .filter((el) => !el.disabled)
      .map((el) => Number(el.dataset.date!.slice(-2)));
    expect(enabled).toEqual([8, 9, 10, 12, 14, 15, 16]);

    // The first day again starts over, as one day is too short.
    await click(day('2026-06-12'));
    expect(wrapper.props('modelValue')).toBeNull();
    expect(day('2026-06-25').disabled).toBe(false);
  });

  it('spans blocked days but does not start or end on one', async () => {
    const wrapper = mountPicker({ disabledDate: isWeekend });
    await open(wrapper);
    expect(day('2026-06-13').disabled).toBe(true);
    await click(day('2026-06-12'));
    await click(day('2026-06-15'));
    expect(wrapper.props('modelValue')).toEqual({ start: '2026-06-12', end: '2026-06-15' });
  });

  it('has no shortcuts by default, and the built-in ones with presets', async () => {
    const wrapper = mountPicker();
    await open(wrapper);
    expect(document.querySelector('.jt-range__presets')).toBeNull();

    await wrapper.setProps({ presets: true });
    await click(preset('Last 7 days'));
    expect(wrapper.props('modelValue')).toEqual({ start: '2026-06-04', end: '2026-06-10' });
    expect(panel()).toBeNull();

    await open(wrapper);
    expect(preset('Last 7 days').classList).toContain('jt-range__preset--selected');
  });

  it('cuts shortcuts to the limits and disables the ones outside them', async () => {
    const wrapper = mountPicker({ presets: true, min: '2026-06-05', max: '2026-06-10' });
    await open(wrapper);
    expect(preset('Last month').disabled).toBe(true);
    await click(preset('This month'));
    expect(wrapper.props('modelValue')).toEqual({ start: '2026-06-05', end: '2026-06-10' });
  });

  it('takes a list of shortcuts, with values or functions', async () => {
    const range = vi.fn(() => ({ start: '2026-04-01', end: '2026-06-30' }));
    const wrapper = mountPicker({
      presets: [
        { label: 'Q1', range: { start: '2026-01-01', end: '2026-03-31' } },
        { label: 'Q2', range },
      ],
    });
    expect(range).not.toHaveBeenCalled();
    await open(wrapper);
    expect(document.querySelectorAll('.jt-range__preset')).toHaveLength(2);
    await click(preset('Q2'));
    expect(wrapper.props('modelValue')).toEqual({ start: '2026-04-01', end: '2026-06-30' });
  });

  it('works from the keyboard', async () => {
    const wrapper = mountPicker({ disabledDate: isWeekend });
    await wrapper.find('[role="combobox"]').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    const focused = () => (document.activeElement as HTMLElement).dataset.date;

    expect(focused()).toBe('2026-06-10');
    for (let i = 0; i < 3; i++) await press('ArrowRight');
    expect(focused()).toBe('2026-06-15'); // skips the weekend
    await press('ArrowUp');
    expect(focused()).toBe('2026-06-08');
    await press('End');
    expect(focused()).toBe('2026-06-12');
    await press('PageDown');
    expect(focused()).toBe('2026-07-13');
    await press('PageDown');
    expect(focused()).toBe('2026-08-13');
    expect(months()).toEqual(['July 2026', 'August 2026']);
  });

  it('shows one month on a phone', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const wrapper = mountPicker();
    await open(wrapper);
    expect(months()).toEqual(['June 2026']);
    await click(document.querySelector<HTMLElement>('[aria-label="Next month"]')!);
    expect(months()).toEqual(['July 2026']);
  });

  it('does not open when disabled', async () => {
    const wrapper = mountPicker({ disabled: true });
    await open(wrapper);
    expect(panel()).toBeNull();
  });

  it('resets and tracks a range kept in two flat fields', async () => {
    const record = { id: 1, name: 'Leave', startDate: '2026-06-01', endDate: '2026-06-05' };
    const wrapper = mount(
      defineComponent({
        components: { JtForm, JtDateRangePicker },
        setup: () => ({ form: ref(), record, model: reactive({ ...record }) }),
        template: `
          <JtForm ref="form" :initial-values="record">
            <JtDateRangePicker
              v-model:start="model.startDate"
              v-model:end="model.endDate"
              start-name="startDate"
              end-name="endDate"
            />
          </JtForm>
        `,
      }),
    );
    const { form, model } = wrapper.vm;
    expect(form.isDirty).toBe(false);

    model.endDate = '2026-06-09';
    await nextTick();
    expect(form.isDirty).toBe(true);

    form.reset();
    await nextTick();
    expect(model).toEqual(record);
    expect(form.isDirty).toBe(false);
  });

  it('picks a month and a year from a heading, in the place of that month', async () => {
    const wrapper = mountPicker({ min: '2025-03-15' });
    await open(wrapper);
    expect(months()).toEqual(['June 2026', 'July 2026']);

    // The second month's year: the year list, then the month grid of the picked year.
    await click(titleButtons()[3]!);
    expect(document.querySelector('.jt-calendar__periods--years')).not.toBeNull();
    expect(period('2024')).toBeUndefined();
    await click(period('2025'));
    expect(period('Feb').disabled).toBe(true);
    expect(period('Mar').disabled).toBe(false);
    await click(period('Mar'));
    // The picked month stays on the right.
    expect(months()).toEqual(['February 2025', 'March 2025']);
    expect(day('2025-03-14').disabled).toBe(true);

    // The first month's name: the month grid of its year.
    await click(titleButtons()[0]!);
    await click(period('Dec'));
    expect(months()).toEqual(['December 2025', 'January 2026']);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('goes back to the days on Esc without closing', async () => {
    const wrapper = mountPicker();
    await open(wrapper);
    await click(titleButton('June'));
    expect(document.activeElement?.textContent?.trim()).toBe('Jun');
    await press('ArrowRight');
    expect(document.activeElement?.textContent?.trim()).toBe('Jul');
    await press('Escape');
    expect(panel()).not.toBeNull();
    expect(months()).toEqual(['June 2026', 'July 2026']);
    expect(document.activeElement?.textContent?.trim()).toBe('June');
  });
});
