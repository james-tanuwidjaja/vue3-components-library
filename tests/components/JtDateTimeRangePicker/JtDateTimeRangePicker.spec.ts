import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, nextTick, ref } from 'vue';

import JtDateTimeRangePicker from '@/components/JtDateTimeRangePicker/JtDateTimeRangePicker.vue';
import { createJt } from '@/plugin';
import JtForm from '@/components/JtForm/JtForm.vue';
import type { JtDateTimeRange } from '@/types';

enableAutoUnmount(afterEach);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 5, 10, 9, 0)); // Wednesday 10 June 2026
});
afterEach(() => vi.useRealTimers());

/** A moment in June 2026. */
const at = (d: number, h = 0, m = 0, s = 0) => new Date(2026, 5, d, h, m, s);

function mountPicker(props: Record<string, unknown> = {}, global = {}) {
  const wrapper = mount(JtDateTimeRangePicker, {
    props: {
      'onUpdate:modelValue': (modelValue: JtDateTimeRange | null) =>
        wrapper.setProps({ modelValue }),
      ...props,
    },
    attachTo: document.body,
    global,
  });
  return wrapper;
}

async function open(wrapper: ReturnType<typeof mountPicker>) {
  await wrapper.find('[role="combobox"]').trigger('click');
  await flushPromises();
}

async function click(element: HTMLElement) {
  element.click();
  await flushPromises();
}

const panel = () => document.querySelector('[role="dialog"]');
const day = (d: number) =>
  document.querySelector<HTMLButtonElement>(`[data-date="2026-06-${String(d).padStart(2, '0')}"]`)!;
const button = (text: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find(
    (el) => el.textContent?.trim() === text,
  )!;
const time = (side: 'Start' | 'End') =>
  document.querySelector<HTMLInputElement>(`[aria-label="${side} time"]`)!;

async function type(side: 'Start' | 'End', text: string) {
  time(side).value = text;
  time(side).dispatchEvent(new Event('input'));
  time(side).dispatchEvent(new FocusEvent('blur'));
  await flushPromises();
}

describe('JtDateTimeRangePicker', () => {
  it('picks whole days by default and needs OK', async () => {
    const wrapper = mountPicker();
    await open(wrapper);
    expect(button('OK').disabled).toBe(true);

    await click(day(12));
    expect(button('OK').disabled).toBe(true);
    await click(day(15));
    expect(wrapper.props('modelValue')).toBeNull();

    await click(button('OK'));
    expect(wrapper.props('modelValue')).toEqual({ start: at(12), end: at(15, 23, 59) });
    expect(wrapper.find('[role="combobox"]').text()).toBe(
      '12/06/2026 00:00 \u2013 15/06/2026 23:59',
    );
    expect(panel()).toBeNull();
  });

  it('sets the times, and Cancel drops the changes', async () => {
    const value = { start: at(1, 8), end: at(2, 17) };
    const wrapper = mountPicker({ modelValue: value });
    await open(wrapper);
    expect(time('Start').value).toBe('08:00');
    await type('Start', '930');
    expect(time('Start').value).toBe('09:30');
    await click(button('Cancel'));
    expect(wrapper.props('modelValue')).toEqual(value);

    await open(wrapper);
    expect(time('Start').value).toBe('08:00');
    await type('Start', '930');
    await type('End', '18:15');
    await click(button('OK'));
    expect(wrapper.props('modelValue')).toEqual({ start: at(1, 9, 30), end: at(2, 18, 15) });
  });

  it('keeps the times for other days, and the bound seconds when nothing changes', async () => {
    const value = { start: at(1, 8, 0, 30), end: at(2, 17, 0, 45) };
    const wrapper = mountPicker({ modelValue: value });
    await open(wrapper);
    await click(button('OK'));
    expect(wrapper.props('modelValue')).toEqual(value);

    await open(wrapper);
    await click(day(20));
    await click(day(21));
    await click(button('OK'));
    expect(wrapper.props('modelValue')).toEqual({ start: at(20, 8), end: at(21, 17) });
  });

  it('never ends before it starts on one day', async () => {
    const wrapper = mountPicker({ modelValue: { start: at(5, 8), end: at(5, 10) } });
    await open(wrapper);
    await type('End', '7:00');
    expect(time('End').value).toBe('08:00');
    await type('Start', '12:00');
    expect(time('End').value).toBe('12:00');
  });

  it('keeps the times inside min and max', async () => {
    const wrapper = mountPicker({ min: at(10, 9, 30, 20), max: at(12, 18) });
    await open(wrapper);
    expect(day(9).disabled).toBe(true);
    expect(day(13).disabled).toBe(true);
    await click(day(10));
    await click(day(12));
    expect(time('Start').value).toBe('09:31');
    expect(time('End').value).toBe('18:00');
    await type('Start', '8');
    expect(time('Start').value).toBe('09:31');
  });

  it('allows the whole day of a max given as a string', async () => {
    const wrapper = mountPicker({ max: '2026-06-12' });
    await open(wrapper);
    await click(day(12));
    await click(day(12));
    expect(time('End').value).toBe('23:59');
  });

  it('rounds a typed time to minute-step', async () => {
    const wrapper = mountPicker({
      minuteStep: 15,
      modelValue: { start: at(5, 8), end: at(6, 10) },
    });
    await open(wrapper);
    await type('Start', '8:20');
    expect(time('Start').value).toBe('08:15');
  });

  it('fills the draft from a shortcut and still needs OK', async () => {
    const wrapper = mountPicker({ presets: true, max: at(10, 9) });
    await open(wrapper);
    await click(button('Today'));
    expect(wrapper.props('modelValue')).toBeNull();
    expect(time('End').value).toBe('09:00');
    await click(button('OK'));
    expect(wrapper.props('modelValue')).toEqual({ start: at(10), end: at(10, 9) });
  });

  it('takes its own shortcuts with times', async () => {
    const wrapper = mountPicker({
      presets: [{ label: 'Day shift', range: () => ({ start: at(10, 7), end: at(10, 15) }) }],
    });
    await open(wrapper);
    expect(button('Day shift').classList).not.toContain('jt-range__preset--selected');
    await click(button('Day shift'));
    expect(button('Day shift').classList).toContain('jt-range__preset--selected');
    await type('End', '16:00');
    expect(button('Day shift').classList).not.toContain('jt-range__preset--selected');
    await type('End', '15:00');
    await click(button('OK'));
    expect(wrapper.props('modelValue')).toEqual({ start: at(10, 7), end: at(10, 15) });
  });

  it.each([
    ['display-format', { displayFormat: 'DD/MM/YYYY hh:mm a' }, {}],
    ['the app', {}, { plugins: [createJt({ locale: { timeFormat: 'hh:mm a' } })] }],
  ])('uses a 12-hour clock from %s', async (_, props, global) => {
    const modelValue = { start: at(5, 8), end: at(5, 20, 30) };
    const wrapper = mountPicker({ modelValue, ...props }, global);
    expect(wrapper.find('[role="combobox"]').text()).toBe(
      '05/06/2026 08:00 AM \u2013 05/06/2026 08:30 PM',
    );
    await open(wrapper);
    expect(time('End').value).toBe('08:30 PM');
  });

  it('stays open while a time is picked from its columns', async () => {
    const wrapper = mountPicker({ modelValue: { start: at(5, 8), end: at(6, 10) } });
    await open(wrapper);
    await click(time('Start'));
    const hour = document.querySelectorAll<HTMLElement>('[aria-label="Hours"] button')[9]!;
    hour.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await click(hour);
    expect(time('Start').value).toBe('09:00');

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushPromises();
    expect(panel()).toBeNull();
  });

  it('binds two separate values', async () => {
    const wrapper = mountPicker({ start: at(1), end: at(2) });
    await open(wrapper);
    await click(day(3));
    await click(day(4));
    await click(button('OK'));
    expect(wrapper.emitted('update:start')?.at(-1)).toEqual([at(3)]);
    expect(wrapper.emitted('update:end')?.at(-1)).toEqual([at(4)]);
  });

  it('resets and tracks a range kept as one value, also when the record loads later', async () => {
    const period = { start: new Date(2026, 5, 1, 8), end: new Date(2026, 5, 2, 17) };
    const { vm } = mount(
      defineComponent({
        components: { JtForm, JtDateTimeRangePicker },
        setup: () => ({
          form: ref(),
          initial: ref<Record<string, unknown>>({}),
          value: ref<typeof period | null>(null),
        }),
        template: `
          <JtForm ref="form" :initial-values="initial">
            <JtDateTimeRangePicker v-model="value" name="period" />
          </JtForm>
        `,
      }),
    );
    vm.initial = { period };
    vm.value = { ...period };
    await nextTick();
    expect(vm.form.isDirty).toBe(false);

    vm.value = null;
    await nextTick();
    expect(vm.form.isDirty).toBe(true);
    vm.form.reset();
    await nextTick();
    expect(vm.value).toEqual(period);
  });
});
