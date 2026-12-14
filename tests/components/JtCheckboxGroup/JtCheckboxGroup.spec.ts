import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtCheckboxGroup from '@/components/JtCheckboxGroup/JtCheckboxGroup.vue';

const items = [
  { label: 'Email', value: 'email' },
  { label: 'SMS', value: 'sms' },
  { label: 'Push', value: 'push' },
];

const boxes = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('input[type="checkbox"]');
const checked = (wrapper: ReturnType<typeof mount>) =>
  boxes(wrapper).map((b) => (b.element as HTMLInputElement).checked);

describe('JtCheckboxGroup', () => {
  it('renders a checkbox per item inside a labelled group', () => {
    const wrapper = mount(JtCheckboxGroup, { props: { items, label: 'Notify by' } });
    expect(boxes(wrapper)).toHaveLength(3);
    expect(wrapper.find('[role="group"]').attributes('aria-label')).toBe('Notify by');
  });

  it('reflects the values in modelValue', () => {
    const wrapper = mount(JtCheckboxGroup, { props: { items, modelValue: ['push', 'email'] } });
    expect(checked(wrapper)).toEqual([true, false, true]);
  });

  it('adds and removes values, in the order of the items', async () => {
    const wrapper = mount(JtCheckboxGroup, { props: { items, modelValue: ['push'] } });
    await boxes(wrapper)[0].trigger('change');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['email', 'push']]);

    await wrapper.setProps({ modelValue: ['email', 'push'] });
    await boxes(wrapper)[2].trigger('change');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['email']]);
  });

  it('keeps values that are not among the items', async () => {
    const wrapper = mount(JtCheckboxGroup, { props: { items, modelValue: ['fax'] } });
    await boxes(wrapper)[1].trigger('change');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['sms', 'fax']]);
  });

  it('supports object values compared deeply', async () => {
    const people = [
      { id: 1, name: 'Ada' },
      { id: 2, name: 'Linus' },
    ];
    const wrapper = mount(JtCheckboxGroup, {
      props: {
        items: people,
        itemValue: (p: any) => p,
        itemLabel: 'name',
        modelValue: [{ id: 2, name: 'Linus' }],
      },
    });
    expect(checked(wrapper)).toEqual([false, true]);
    expect(wrapper.text()).toContain('Ada');
    await boxes(wrapper)[0].trigger('change');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([people]);
  });

  it('treats plain items as their own value and label', () => {
    const wrapper = mount(JtCheckboxGroup, { props: { items: ['a', 'b'], modelValue: ['b'] } });
    expect(checked(wrapper)).toEqual([false, true]);
    expect(wrapper.text()).toContain('a');
  });

  describe('select all', () => {
    it('is hidden unless select-all is set', () => {
      expect(mount(JtCheckboxGroup, { props: { items } }).text()).not.toContain('Select all');
    });

    it('shows unchecked, mixed or checked from the selection', async () => {
      const wrapper = mount(JtCheckboxGroup, { props: { items, selectAll: true } });
      const all = () => boxes(wrapper)[0].element as HTMLInputElement;
      expect([all().checked, all().indeterminate]).toEqual([false, false]);

      await wrapper.setProps({ modelValue: ['sms'] });
      expect([all().checked, all().indeterminate]).toEqual([false, true]);

      await wrapper.setProps({ modelValue: ['email', 'sms', 'push'] });
      expect([all().checked, all().indeterminate]).toEqual([true, false]);
    });

    it('checks every item, then clears them', async () => {
      const wrapper = mount(JtCheckboxGroup, {
        props: { items, selectAll: true, modelValue: ['sms', 'fax'] },
      });
      await boxes(wrapper)[0].trigger('change');
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
        ['email', 'sms', 'push', 'fax'],
      ]);

      await wrapper.setProps({ modelValue: ['email', 'sms', 'push', 'fax'] });
      await boxes(wrapper)[0].trigger('change');
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['fax']]);
    });

    it('uses select-all-label', () => {
      const wrapper = mount(JtCheckboxGroup, {
        props: { items, selectAll: true, selectAllLabel: 'All channels' },
      });
      expect(wrapper.text()).toContain('All channels');
    });
  });

  it('runs rules and shows the error after blur', async () => {
    const wrapper = mount(JtCheckboxGroup, {
      props: {
        items,
        modelValue: [],
        rules: [(v: unknown[]) => v.length > 0 || 'Pick at least one'],
      },
    });
    await boxes(wrapper)[0].trigger('blur');
    expect(wrapper.find('.jt-field__message--error').text()).toBe('Pick at least one');
  });

  it('disables every checkbox when disabled', () => {
    const wrapper = mount(JtCheckboxGroup, { props: { items, selectAll: true, disabled: true } });
    expect(boxes(wrapper).every((b) => (b.element as HTMLInputElement).disabled)).toBe(true);
  });
});
