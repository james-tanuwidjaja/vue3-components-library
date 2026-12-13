import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtBadge from '@/components/JtBadge/JtBadge.vue';

describe('JtBadge', () => {
  it('renders a standalone count', () => {
    const wrapper = mount(JtBadge, { props: { content: 12 } });
    expect(wrapper.classes()).toContain('jt-badge');
    expect(wrapper.classes()).not.toContain('jt-badge--floating');
    expect(wrapper.text()).toBe('12');
  });

  it('caps counts above max', () => {
    expect(mount(JtBadge, { props: { content: 120 } }).text()).toBe('99+');
    expect(mount(JtBadge, { props: { content: 12, max: 9 } }).text()).toBe('9+');
    expect(mount(JtBadge, { props: { content: 9, max: 9 } }).text()).toBe('9');
  });

  it('shows text content as it is', () => {
    expect(mount(JtBadge, { props: { content: 'New' } }).text()).toBe('New');
  });

  it('hides zero unless showZero', () => {
    expect(
      mount(JtBadge, { props: { content: 0 } })
        .find('.jt-badge')
        .exists(),
    ).toBe(false);
    expect(mount(JtBadge, { props: { content: 0, showZero: true } }).text()).toBe('0');
  });

  it('hides when there is no content and no dot', () => {
    expect(mount(JtBadge).find('.jt-badge').exists()).toBe(false);
  });

  it('renders a dot with no text', () => {
    const wrapper = mount(JtBadge, { props: { dot: true, content: 5 } });
    expect(wrapper.classes()).toContain('jt-badge--dot');
    expect(wrapper.text()).toBe('');
  });

  it('floats over the default slot', () => {
    const wrapper = mount(JtBadge, {
      props: { content: 3, color: 'danger' },
      slots: { default: '<button>Inbox</button>' },
    });
    expect(wrapper.classes()).toContain('jt-badge-wrapper');
    expect(wrapper.find('button').text()).toBe('Inbox');
    const badge = wrapper.find('.jt-badge');
    expect(badge.classes()).toEqual(
      expect.arrayContaining(['jt-badge--floating', 'jt-badge--danger', 'jt-badge--md']),
    );
    expect(badge.text()).toBe('3');
  });

  it('keeps the slot and drops the badge when hidden', () => {
    const wrapper = mount(JtBadge, {
      props: { content: 0 },
      slots: { default: '<button>Inbox</button>' },
    });
    expect(wrapper.find('button').exists()).toBe(true);
    expect(wrapper.find('.jt-badge').exists()).toBe(false);
  });

  it('gives screen readers the label in place of the visible text', () => {
    const wrapper = mount(JtBadge, { props: { content: 3, label: '3 unread messages' } });
    expect(wrapper.find('.jt-badge__label').text()).toBe('3 unread messages');
    expect(wrapper.find('[aria-hidden="true"]').text()).toBe('3');
  });
});
