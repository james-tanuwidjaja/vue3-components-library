import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';

import JtActionMenuItem from '@/components/JtActionMenuItem/JtActionMenuItem.vue';

describe('JtActionMenuItem', () => {
  it('renders a menuitem with its label, icon and color', () => {
    const wrapper = mount(JtActionMenuItem, {
      props: { label: 'Delete', icon: 'mdi mdi-delete', color: 'danger' },
    });
    const button = wrapper.find('[role="menuitem"]');
    expect(button.text()).toBe('Delete');
    expect(button.classes()).toContain('jt-action-menu__item--danger');
    expect(wrapper.find('.jt-action-menu__icon i').classes()).toContain('mdi-delete');
  });

  it('renders a component icon', () => {
    const Icon = defineComponent({ render: () => h('svg', { class: 'svg-icon' }) });
    const wrapper = mount(JtActionMenuItem, { props: { label: 'Edit', icon: Icon } });
    expect(wrapper.find('.svg-icon').exists()).toBe(true);
  });

  it('renders a separator when divider is set', () => {
    const wrapper = mount(JtActionMenuItem, { props: { divider: true } });
    expect(wrapper.find('[role="separator"]').exists()).toBe(true);
    expect(wrapper.find('[role="menuitem"]').exists()).toBe(false);
  });

  it('emits click outside a menu, but not when disabled', async () => {
    const wrapper = mount(JtActionMenuItem, { props: { label: 'Edit' } });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);

    await wrapper.setProps({ disabled: true });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('uses the default slot for its content', () => {
    const wrapper = mount(JtActionMenuItem, { slots: { default: '<em>Export</em>' } });
    expect(wrapper.find('.jt-action-menu__label em').text()).toBe('Export');
  });
});
