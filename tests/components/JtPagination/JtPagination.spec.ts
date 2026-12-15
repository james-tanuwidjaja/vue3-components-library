import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtPagination from '@/components/JtPagination/JtPagination.vue';

const pageButtons = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.jt-pagination__btn:not(.jt-pagination__btn--text)').map((b) => b.text());

describe('JtPagination', () => {
  it('renders a navigation landmark with the range text', () => {
    const wrapper = mount(JtPagination, { props: { total: 250, page: 3, pageSize: 10 } });
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Pagination');
    expect(wrapper.find('.jt-pagination-bar__range').text()).toBe('21\u201330 of 250');
  });

  it('shows 0 of 0 when there are no items, and one page', () => {
    const wrapper = mount(JtPagination, { props: { total: 0 } });
    expect(wrapper.find('.jt-pagination-bar__range').text()).toBe('0 of 0');
    expect(pageButtons(wrapper)).toEqual(['1']);
  });

  it('windows the page buttons around the current page', () => {
    const wrapper = mount(JtPagination, { props: { total: 200, page: 10, pageSize: 10 } });
    expect(pageButtons(wrapper)).toEqual(['1', '9', '10', '11', '20']);
    expect(wrapper.find('[aria-current="page"]').text()).toBe('10');
  });

  it('clamps a page past the end to the last page', () => {
    const wrapper = mount(JtPagination, { props: { total: 25, page: 9, pageSize: 10 } });
    expect(wrapper.find('[aria-current="page"]').text()).toBe('3');
    expect(wrapper.find('.jt-pagination-bar__range').text()).toBe('21\u201325 of 25');
  });

  it('emits update:page and change when a page is picked', async () => {
    const wrapper = mount(JtPagination, { props: { total: 50, pageSize: 10 } });
    await wrapper
      .findAll('.jt-pagination__btn')
      .find((b) => b.text() === '2')!
      .trigger('click');
    expect(wrapper.emitted('update:page')).toEqual([[2]]);
    expect(wrapper.emitted('change')).toEqual([[{ page: 2, pageSize: 10 }]]);
  });

  it('First and Last jump to the ends and are disabled there', async () => {
    const wrapper = mount(JtPagination, { props: { total: 50, page: 1 } });
    const [first, last] = wrapper.findAll('.jt-pagination__btn--text');
    expect(first.attributes('disabled')).toBeDefined();
    await last.trigger('click');
    expect(wrapper.emitted('update:page')).toEqual([[5]]);
  });

  it('hides the page size picker without options', () => {
    const wrapper = mount(JtPagination, { props: { total: 50 } });
    expect(wrapper.find('select').exists()).toBe(false);
  });

  it('keeps the first item in view when the page size changes', async () => {
    const wrapper = mount(JtPagination, {
      props: { total: 250, page: 5, pageSize: 10, pageSizeOptions: [10, 25, 50] },
    });
    // Page 5 of 10 starts at item 41, which is on page 2 of 25.
    await wrapper.find('select').setValue('25');
    expect(wrapper.emitted('update:pageSize')).toEqual([[25]]);
    expect(wrapper.emitted('update:page')).toEqual([[2]]);
    expect(wrapper.emitted('change')).toEqual([[{ page: 2, pageSize: 25 }]]);
  });

  it('adds the current page size to the options when they leave it out', () => {
    const wrapper = mount(JtPagination, {
      props: { total: 100, pageSize: 20, pageSizeOptions: [10, 50] },
    });
    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['10', '20', '50']);
  });

  it('hides the range text with show-range false, and a slot replaces it', () => {
    expect(
      mount(JtPagination, { props: { total: 10, showRange: false } })
        .find('.jt-pagination-bar__range')
        .exists(),
    ).toBe(false);
    const wrapper = mount(JtPagination, {
      props: { total: 42, pageSize: 10 },
      slots: { range: ({ start, end, total }: any) => `Showing ${start} to ${end} of ${total}` },
    });
    expect(wrapper.find('.jt-pagination-bar__range').text()).toBe('Showing 1 to 10 of 42');
  });

  it('disables every control when disabled', () => {
    const wrapper = mount(JtPagination, {
      props: { total: 50, page: 2, disabled: true, pageSizeOptions: [10, 20] },
    });
    expect(wrapper.findAll('button').every((b) => b.attributes('disabled') !== undefined)).toBe(
      true,
    );
    expect(wrapper.find('select').attributes('disabled')).toBeDefined();
  });
});
