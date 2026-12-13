import { describe, it, expect, afterEach } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';

import JtTimePicker from '@/components/JtTimePicker/JtTimePicker.vue';
import JtForm from '@/components/JtForm/JtForm.vue';
import { required } from '@/constants';
import { createJt } from '@/plugin';

enableAutoUnmount(afterEach);

function mountPicker(props: Record<string, unknown> = {}, global = {}) {
  const wrapper = mount(JtTimePicker, {
    props: {
      'onUpdate:modelValue': (modelValue: string | null) => wrapper.setProps({ modelValue }),
      ...props,
    },
    attachTo: document.body,
    global,
  });
  return wrapper;
}

const column = (label: string) => [
  ...document.querySelectorAll<HTMLButtonElement>(`[aria-label="${label}"] button`),
];
const option = (label: string, text: string) =>
  column(label).find((el) => el.textContent?.trim() === text)!;

async function type(wrapper: ReturnType<typeof mountPicker>, text: string) {
  const input = wrapper.find('input');
  await input.setValue(text);
  await input.trigger('blur');
  await flushPromises();
}

describe('JtTimePicker', () => {
  it('turns typed text into a 24-hour HH:mm value', async () => {
    const wrapper = mountPicker();
    await type(wrapper, '0830');
    expect(wrapper.props('modelValue')).toBe('08:30');
    expect(wrapper.find('input').element.value).toBe('08:30');
  });

  it('goes back to the last value when the text is not a time, and clears on empty', async () => {
    const wrapper = mountPicker({ modelValue: '09:00' });
    await type(wrapper, 'soon');
    expect(wrapper.find('input').element.value).toBe('09:00');
    expect(wrapper.props('modelValue')).toBe('09:00');

    await type(wrapper, '');
    expect(wrapper.props('modelValue')).toBeNull();
  });

  it('picks from the hour and minute columns and stays open', async () => {
    const wrapper = mountPicker();
    await wrapper.find('input').trigger('click');
    option('Hours', '14').click();
    await flushPromises();
    option('Minutes', '45').click();
    await flushPromises();
    expect(wrapper.props('modelValue')).toBe('14:45');
    expect(column('Hours')).toHaveLength(24);
    expect(option('Minutes', '45').getAttribute('aria-selected')).toBe('true');
  });

  it('shows AM/PM with a 12-hour format but keeps the 24-hour value', async () => {
    const wrapper = mountPicker({ modelValue: '08:30', displayFormat: 'hh:mm a' });
    expect(wrapper.find('input').element.value).toBe('08:30 AM');
    await wrapper.find('input').trigger('click');
    expect(column('Hours')).toHaveLength(12);
    option('AM/PM', 'PM').click();
    await flushPromises();
    expect(wrapper.props('modelValue')).toBe('20:30');
    expect(wrapper.find('input').element.value).toBe('08:30 PM');
  });

  it('takes the clock from createJt({ locale: { timeFormat } })', () => {
    const wrapper = mountPicker(
      { modelValue: '20:30' },
      { plugins: [createJt({ locale: { timeFormat: 'hh:mm a' } })] },
    );
    expect(wrapper.find('input').element.value).toBe('08:30 PM');
  });

  it('rounds to minute-step and moves a typed time inside min and max', async () => {
    const wrapper = mountPicker({ min: '08:00', max: '17:00', minuteStep: 15 });
    await type(wrapper, '9:20');
    expect(wrapper.props('modelValue')).toBe('09:15');
    await type(wrapper, '22:00');
    expect(wrapper.props('modelValue')).toBe('17:00');

    await wrapper.find('input').trigger('click');
    expect(column('Minutes').map((el) => el.textContent?.trim())).toEqual(['00', '15', '30', '45']);
    expect(option('Hours', '07').disabled).toBe(true);
    expect(option('Minutes', '15').disabled).toBe(true);
  });

  it('opens with the down arrow, moves with the arrow keys and closes with Escape', async () => {
    const wrapper = mountPicker({ modelValue: '08:30' });
    await wrapper.find('input').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    expect(document.activeElement?.textContent?.trim()).toBe('08');

    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await flushPromises();
    };
    await press('ArrowDown');
    expect(wrapper.props('modelValue')).toBe('09:30');
    await press('ArrowRight');
    expect(document.activeElement?.textContent?.trim()).toBe('30');
    await press('Escape');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(wrapper.find('input').element);
  });

  it('clears with the clear button and does not open when disabled', async () => {
    const wrapper = mountPicker({ modelValue: '08:30', clearable: true });
    await wrapper.find('[aria-label="Clear"]').trigger('click');
    expect(wrapper.props('modelValue')).toBeNull();

    await wrapper.setProps({ disabled: true });
    await wrapper.find('input').trigger('click');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('validates on blur and resets with its form', async () => {
    const wrapper = mount(
      defineComponent({
        components: { JtForm, JtTimePicker },
        setup: () => ({ form: ref(), time: ref<string | null>('08:00'), required }),
        template: `
          <JtForm ref="form" :initial-values="{ time: '08:00' }">
            <JtTimePicker v-model="time" name="time" :rules="[required('Pick a time')]" />
          </JtForm>
        `,
      }),
      { attachTo: document.body },
    );
    await wrapper.find('input').setValue('');
    await wrapper.find('input').trigger('blur');
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toBe('Pick a time');
    expect(wrapper.vm.form.isDirty).toBe(true);

    wrapper.vm.form.reset();
    await flushPromises();
    expect(wrapper.vm.time).toBe('08:00');
    expect(wrapper.vm.form.isDirty).toBe(false);
  });
});
