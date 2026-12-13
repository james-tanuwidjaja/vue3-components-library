import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtActionBar from '@/components/JtActionBar/JtActionBar.vue';

describe('JtActionBar', () => {
  it('renders its buttons, sticky and aligned to the end by default', () => {
    const wrapper = mount(JtActionBar, { slots: { default: '<button>Save</button>' } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-action-bar', 'jt-action-bar--sticky', 'jt-action-bar--end']),
    );
    expect(wrapper.find('button').text()).toBe('Save');
  });

  it('can sit in place instead of sticking', () => {
    const wrapper = mount(JtActionBar, { props: { sticky: false } });
    expect(wrapper.classes()).not.toContain('jt-action-bar--sticky');
  });

  it.each(['start', 'between'] as const)('applies align %s', (align) => {
    expect(mount(JtActionBar, { props: { align } }).classes()).toContain(`jt-action-bar--${align}`);
  });

  it('is a labelled group only when it has a label', () => {
    expect(mount(JtActionBar).attributes('role')).toBeUndefined();
    const wrapper = mount(JtActionBar, { props: { label: 'Form actions' } });
    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('Form actions');
  });
});
