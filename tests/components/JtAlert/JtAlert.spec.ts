import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtAlert from '@/components/JtAlert/JtAlert.vue';

describe('JtAlert', () => {
  it('renders the title and message', () => {
    const wrapper = mount(JtAlert, {
      props: { title: 'Heads up' },
      slots: { default: 'Prices change on 1 January.' },
    });
    expect(wrapper.find('.jt-alert__title').text()).toBe('Heads up');
    expect(wrapper.find('.jt-alert__message').text()).toBe('Prices change on 1 January.');
  });

  it('defaults to info, tonal, the status role and an icon', () => {
    const wrapper = mount(JtAlert, { slots: { default: 'Note' } });
    expect(wrapper.classes()).toContain('jt-alert--info');
    expect(wrapper.classes()).toContain('jt-alert--tonal');
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.find('.jt-status-icon').exists()).toBe(true);
  });

  it.each(['warning', 'danger'] as const)('uses the alert role for %s', (color) => {
    const wrapper = mount(JtAlert, { props: { color }, slots: { default: 'Careful' } });
    expect(wrapper.classes()).toContain(`jt-alert--${color}`);
    expect(wrapper.attributes('role')).toBe('alert');
  });

  it('applies the variant class', () => {
    const wrapper = mount(JtAlert, { props: { variant: 'filled', color: 'success' } });
    expect(wrapper.classes()).toContain('jt-alert--filled');
    expect(wrapper.classes()).toContain('jt-alert--success');
  });

  it('hides the icon when icon is false', () => {
    const wrapper = mount(JtAlert, { props: { icon: false } });
    expect(wrapper.find('.jt-status-icon').exists()).toBe(false);
  });

  it('renders the icon, title and actions slots', () => {
    const wrapper = mount(JtAlert, {
      slots: {
        icon: '<i class="custom-icon" />',
        title: '<strong>Custom</strong>',
        actions: '<button>Retry</button>',
      },
    });
    expect(wrapper.find('.custom-icon').exists()).toBe(true);
    expect(wrapper.find('.jt-status-icon').exists()).toBe(false);
    expect(wrapper.find('.jt-alert__title').text()).toBe('Custom');
    expect(wrapper.find('.jt-alert__actions button').text()).toBe('Retry');
  });

  it('has no close button unless closable', () => {
    expect(mount(JtAlert).find('.jt-alert__close').exists()).toBe(false);
  });

  it('emits close from the close button', async () => {
    const wrapper = mount(JtAlert, { props: { closable: true, closeLabel: 'Dismiss' } });
    const button = wrapper.find('.jt-alert__close');
    expect(button.attributes('aria-label')).toBe('Dismiss');
    await button.trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('leaves out empty message and actions blocks', () => {
    const wrapper = mount(JtAlert, { props: { title: 'Only a title' } });
    expect(wrapper.find('.jt-alert__message').exists()).toBe(false);
    expect(wrapper.find('.jt-alert__actions').exists()).toBe(false);
  });
});
