import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';

import JtPageHeader from '@/components/JtPageHeader/JtPageHeader.vue';

// Stands in for RouterLink: renders an <a> and exposes the `to` it was given.
const FakeLink = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  setup(props, { slots, attrs }) {
    return () => h('a', { ...attrs, 'data-to': JSON.stringify(props.to) }, slots.default?.());
  },
});

describe('JtPageHeader', () => {
  it('renders the title as h1 and the subtitle', () => {
    const wrapper = mount(JtPageHeader, { props: { title: 'Invoice 42', subtitle: 'Draft' } });
    expect(wrapper.find('h1.jt-page-header__title').text()).toBe('Invoice 42');
    expect(wrapper.find('.jt-page-header__subtitle').text()).toBe('Draft');
    expect(wrapper.find('nav').exists()).toBe(false);
    expect(wrapper.find('.jt-page-header__back').exists()).toBe(false);
  });

  it('renders breadcrumbs with the last one as the current page', () => {
    const wrapper = mount(JtPageHeader, {
      props: {
        title: 'Invoice 42',
        breadcrumbs: [
          { label: 'Home', href: '/' },
          { label: 'Invoices', to: '/invoices' },
          { label: 'No link' },
          { label: 'Invoice 42', href: '/invoices/42' },
        ],
      },
    });
    const nav = wrapper.find('nav');
    expect(nav.attributes('aria-label')).toBe('Breadcrumb');
    const crumbs = wrapper.findAll('.jt-page-header__crumb');
    expect(crumbs).toHaveLength(4);
    expect(crumbs[0]!.find('a').attributes('href')).toBe('/');
    // Without a linkComponent, a string `to` becomes a plain href.
    expect(crumbs[1]!.find('a').attributes('href')).toBe('/invoices');
    expect(crumbs[2]!.find('a').exists()).toBe(false);
    const last = crumbs[3]!.find('.jt-page-header__crumb-text');
    expect(last.attributes('aria-current')).toBe('page');
    expect(crumbs[3]!.find('a').exists()).toBe(false);
  });

  it('renders `to` links through linkComponent', () => {
    const wrapper = mount(JtPageHeader, {
      props: {
        linkComponent: FakeLink,
        breadcrumbs: [{ label: 'Invoices', to: { name: 'invoices' } }, { label: 'Here' }],
        backTo: '/invoices',
      },
    });
    expect(wrapper.find('.jt-page-header__crumb-link').attributes('data-to')).toBe(
      JSON.stringify({ name: 'invoices' }),
    );
    expect(wrapper.find('.jt-page-header__back-button').attributes('data-to')).toBe(
      JSON.stringify('/invoices'),
    );
  });

  it('shows the back arrow as a link with back-to and emits back on click', async () => {
    const wrapper = mount(JtPageHeader, { props: { title: 'T', backTo: '/list' } });
    const back = wrapper.find('.jt-page-header__back-button');
    expect(back.element.tagName).toBe('A');
    expect(back.attributes('href')).toBe('/list');
    expect(back.attributes('aria-label')).toBe('Back');
    await back.trigger('click');
    expect(wrapper.emitted('back')).toHaveLength(1);
  });

  it('shows the back arrow as a button when only @back is listened to', async () => {
    let calls = 0;
    const wrapper = mount(JtPageHeader, {
      props: { title: 'T', backLabel: 'Back to invoices', onBack: () => calls++ },
    });
    const back = wrapper.find('.jt-page-header__back-button');
    expect(back.element.tagName).toBe('BUTTON');
    expect(back.attributes('aria-label')).toBe('Back to invoices');
    await back.trigger('click');
    expect(calls).toBe(1);
  });

  it('renders the breadcrumbs, back, title, subtitle and actions slots', () => {
    const wrapper = mount(JtPageHeader, {
      props: { title: 'ignored', breadcrumbs: [{ label: 'A' }] },
      slots: {
        breadcrumbs: '<span class="mine">Crumbs</span>',
        back: '<button class="my-back">\u2190</button>',
        title: 'Custom title',
        subtitle: 'Custom subtitle',
        actions: '<button>Save</button>',
      },
    });
    expect(wrapper.find('nav .mine').text()).toBe('Crumbs');
    expect(wrapper.find('.jt-page-header__crumbs').exists()).toBe(false);
    expect(wrapper.find('.my-back').exists()).toBe(true);
    expect(wrapper.find('h1').text()).toBe('Custom title');
    expect(wrapper.find('.jt-page-header__subtitle').text()).toBe('Custom subtitle');
    expect(wrapper.find('.jt-page-header__actions button').text()).toBe('Save');
  });

  it('gives links that would run a script no href', () => {
    const url = 'javascript:alert(1)';
    const wrapper = mount(JtPageHeader, {
      props: {
        breadcrumbs: [{ label: 'A', href: url }, { label: 'B', to: url }, { label: 'Here' }],
        backTo: url,
      },
    });
    const links = wrapper.findAll('a');
    expect(links).toHaveLength(3);
    for (const link of links) expect(link.attributes('href')).toBeUndefined();
  });
});
