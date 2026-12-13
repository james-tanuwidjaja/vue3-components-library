import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtEmptyState from '@/components/JtEmptyState/JtEmptyState.vue';
import { EMPTY_STATE_ICON_PATHS } from '@/constants';

describe('JtEmptyState', () => {
  it('renders the title and description', () => {
    const wrapper = mount(JtEmptyState, {
      props: { title: 'No customers yet', description: 'Add your first customer.' },
    });
    expect(wrapper.find('.jt-empty-state__title').text()).toBe('No customers yet');
    expect(wrapper.find('.jt-empty-state__description').text()).toBe('Add your first customer.');
  });

  it('defaults to the empty icon and the md size', () => {
    const wrapper = mount(JtEmptyState, { props: { title: 'Empty' } });
    expect(wrapper.classes()).toContain('jt-empty-state--md');
    const paths = wrapper.findAll('.jt-empty-state__icon path').map((p) => p.attributes('d'));
    expect(paths).toEqual(EMPTY_STATE_ICON_PATHS.empty);
  });

  it.each(['search', 'error'] as const)('draws the %s icon', (type) => {
    const wrapper = mount(JtEmptyState, { props: { type } });
    const paths = wrapper.findAll('.jt-empty-state__icon path').map((p) => p.attributes('d'));
    expect(paths).toEqual(EMPTY_STATE_ICON_PATHS[type]);
  });

  it('hides the icon when icon is false', () => {
    const wrapper = mount(JtEmptyState, { props: { icon: false, title: 'x' } });
    expect(wrapper.find('.jt-empty-state__icon').exists()).toBe(false);
  });

  it('applies the size class', () => {
    expect(mount(JtEmptyState, { props: { size: 'sm' } }).classes()).toContain(
      'jt-empty-state--sm',
    );
  });

  it('renders the icon, title, default and actions slots', () => {
    const wrapper = mount(JtEmptyState, {
      slots: {
        icon: '<i class="custom-icon" />',
        title: '<strong>Custom</strong>',
        default: 'Try another search.',
        actions: '<button>Clear filters</button>',
      },
    });
    expect(wrapper.find('.custom-icon').exists()).toBe(true);
    expect(wrapper.find('.jt-empty-state__icon svg').exists()).toBe(false);
    expect(wrapper.find('.jt-empty-state__title').text()).toBe('Custom');
    expect(wrapper.find('.jt-empty-state__description').text()).toBe('Try another search.');
    expect(wrapper.find('.jt-empty-state__actions button').text()).toBe('Clear filters');
  });

  it('leaves out empty blocks', () => {
    const wrapper = mount(JtEmptyState, { props: { title: 'Only a title' } });
    expect(wrapper.find('.jt-empty-state__description').exists()).toBe(false);
    expect(wrapper.find('.jt-empty-state__actions').exists()).toBe(false);
  });
});
