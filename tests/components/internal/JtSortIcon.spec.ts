import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtSortIcon from '@/components/internal/JtSortIcon.vue';

describe('JtSortIcon', () => {
  it('draws both arrows when unsorted', () => {
    const wrapper = mount(JtSortIcon);
    expect(wrapper.attributes('data-direction')).toBe('none');
    expect(wrapper.findAll('path')).toHaveLength(2);
  });

  it('draws one arrow for each sort direction', async () => {
    const wrapper = mount(JtSortIcon, { props: { direction: 'asc' } });
    expect(wrapper.findAll('path')).toHaveLength(1);
    const asc = wrapper.find('path').attributes('d');

    await wrapper.setProps({ direction: 'desc' });
    expect(wrapper.attributes('data-direction')).toBe('desc');
    expect(wrapper.findAll('path')).toHaveLength(1);
    expect(wrapper.find('path').attributes('d')).not.toBe(asc);
  });

  it('is a monochrome SVG with no text glyphs', () => {
    const wrapper = mount(JtSortIcon);
    expect(wrapper.element.tagName.toLowerCase()).toBe('svg');
    expect(wrapper.attributes('fill')).toBe('currentColor');
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.text()).toBe('');
  });
});
