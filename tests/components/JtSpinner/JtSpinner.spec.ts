import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtSpinner from '@/components/JtSpinner/JtSpinner.vue';
import { createJt } from '@/plugin';

describe('JtSpinner', () => {
  it('is an md status that says Loading and inherits the text color by default', () => {
    const wrapper = mount(JtSpinner);
    expect(wrapper.classes()).toEqual(['jt-spinner', 'jt-spinner--md']);
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.attributes('aria-hidden')).toBeUndefined();
    expect(wrapper.find('.jt-spinner__label').text()).toBe('Loading');
  });

  it('takes its own label', () => {
    const wrapper = mount(JtSpinner, { props: { label: 'Saving the invoice' } });
    expect(wrapper.text()).toBe('Saving the invoice');
  });

  it('is hidden from screen readers with an empty label', () => {
    const wrapper = mount(JtSpinner, { props: { label: '' } });
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.jt-spinner__label').exists()).toBe(false);
  });

  it('takes a color and a size name or number of pixels', async () => {
    const wrapper = mount(JtSpinner, { props: { color: 'primary', size: 'lg' } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-spinner--primary', 'jt-spinner--lg']),
    );

    await wrapper.setProps({ size: 56 });
    expect(wrapper.classes()).toContain('jt-spinner--custom');
    expect(wrapper.classes()).not.toContain('jt-spinner--lg');
    expect(wrapper.attributes('style')).toContain('--_spinner-size: 56px');
  });

  it('reads size and color from createJt defaults', () => {
    const wrapper = mount(JtSpinner, {
      global: {
        plugins: [createJt({ defaults: { JtSpinner: { size: 'sm', color: 'info' } } })],
      },
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-spinner--sm', 'jt-spinner--info']),
    );
  });
});
