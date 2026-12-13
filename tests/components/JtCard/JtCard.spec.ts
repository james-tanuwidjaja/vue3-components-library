import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtCard from '@/components/JtCard/JtCard.vue';

describe('JtCard', () => {
  it('renders the title, subtitle and body, outlined with md padding by default', () => {
    const wrapper = mount(JtCard, {
      props: { title: 'Customer', subtitle: 'Billing details' },
      slots: { default: 'Body' },
    });
    expect(wrapper.element.tagName).toBe('SECTION');
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-card--outlined', 'jt-card--padding-md']),
    );
    expect(wrapper.find('.jt-card__title').text()).toBe('Customer');
    expect(wrapper.find('.jt-card__subtitle').text()).toBe('Billing details');
    expect(wrapper.find('.jt-card__body').text()).toBe('Body');
    const titleId = wrapper.find('.jt-card__title').attributes('id');
    expect(wrapper.attributes('aria-labelledby')).toBe(titleId);
  });

  it('has no header without a title, subtitle, actions or header slot', () => {
    const wrapper = mount(JtCard, { slots: { default: 'Body' } });
    expect(wrapper.find('.jt-card__header').exists()).toBe(false);
    expect(wrapper.attributes('aria-labelledby')).toBeUndefined();
  });

  it('applies the variant and padding classes', () => {
    const wrapper = mount(JtCard, { props: { variant: 'elevated', padding: 'none' } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-card--elevated', 'jt-card--padding-none']),
    );
  });

  it('renders the header, title, actions and footer slots', () => {
    const wrapper = mount(JtCard, {
      props: { title: 'ignored' },
      slots: {
        title: '<b>Custom</b>',
        actions: '<button>Edit</button>',
        footer: '<button>Save</button>',
      },
    });
    expect(wrapper.find('.jt-card__title b').text()).toBe('Custom');
    expect(wrapper.find('.jt-card__actions button').text()).toBe('Edit');
    expect(wrapper.find('.jt-card__footer button').text()).toBe('Save');

    const custom = mount(JtCard, { slots: { header: '<h2>Mine</h2>' } });
    expect(custom.find('.jt-card__header h2').text()).toBe('Mine');
  });

  it('is not collapsible by default and ignores open=false', () => {
    const wrapper = mount(JtCard, { props: { title: 'T', open: false }, slots: { default: 'B' } });
    expect(wrapper.find('.jt-card__toggle').exists()).toBe(false);
    expect(wrapper.find('.jt-card__body').isVisible()).toBe(true);
  });

  it('collapsible: the header button folds the body and emits update:open', async () => {
    const wrapper = mount(JtCard, {
      props: { title: 'Address', collapsible: true },
      slots: { default: '<input name="street" />', footer: 'F' },
      attachTo: document.body,
    });
    const toggle = wrapper.find('.jt-card__toggle');
    const body = wrapper.find('.jt-card__body');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(toggle.attributes('aria-controls')).toBe(body.attributes('id'));

    await toggle.trigger('click');
    expect(wrapper.emitted('update:open')).toEqual([[false]]);
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(wrapper.classes()).toContain('jt-card--collapsed');
    expect(body.isVisible()).toBe(false);
    expect(wrapper.find('.jt-card__footer').isVisible()).toBe(false);
    // Hidden, not removed: a JtForm around the card still sees the field.
    expect(wrapper.find('input[name="street"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it('collapsible: follows v-model:open', async () => {
    const wrapper = mount(JtCard, {
      props: { title: 'T', collapsible: true, open: false },
      slots: { default: 'B' },
    });
    expect(wrapper.find('.jt-card__body').attributes('style')).toContain('display: none');
    await wrapper.setProps({ open: true });
    expect(wrapper.find('.jt-card__body').attributes('style') ?? '').not.toContain('display: none');
  });
});
