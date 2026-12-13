import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtStatusChip from '@/components/JtStatusChip/JtStatusChip.vue';

describe('JtStatusChip', () => {
  it('renders the label prop or the default slot', () => {
    expect(mount(JtStatusChip, { props: { label: 'Draft' } }).text()).toBe('Draft');
    const slotted = mount(JtStatusChip, { props: { label: 'x' }, slots: { default: 'Approved' } });
    expect(slotted.text()).toBe('Approved');
  });

  it('defaults to neutral, tonal and md', () => {
    const wrapper = mount(JtStatusChip, { props: { label: 'Draft' } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'jt-status-chip--neutral',
        'jt-status-chip--tonal',
        'jt-status-chip--md',
      ]),
    );
    expect(wrapper.attributes('style')).toBeUndefined();
  });

  it('applies a built-in color, variant and size', () => {
    const wrapper = mount(JtStatusChip, {
      props: { label: 'Rejected', color: 'danger', variant: 'outlined', size: 'sm' },
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'jt-status-chip--danger',
        'jt-status-chip--outlined',
        'jt-status-chip--sm',
      ]),
    );
  });

  it('takes any CSS color through a custom property', () => {
    const wrapper = mount(JtStatusChip, {
      props: { label: 'On hold', color: '#7c3aed', variant: 'filled' },
    });
    expect(wrapper.classes()).toContain('jt-status-chip--custom');
    expect(wrapper.classes()).not.toContain('jt-status-chip--#7c3aed');
    expect(wrapper.attributes('style')).toContain('--jt-status-chip-color: #7c3aed');
  });

  it('shows a dot when asked', () => {
    expect(mount(JtStatusChip).find('.jt-status-chip__dot').exists()).toBe(false);
    expect(
      mount(JtStatusChip, { props: { dot: true } })
        .find('.jt-status-chip__dot')
        .exists(),
    ).toBe(true);
  });

  it('renders the prepend and append slots', () => {
    const wrapper = mount(JtStatusChip, {
      props: { label: 'Paid' },
      slots: { prepend: '<i class="before" />', append: '<i class="after" />' },
    });
    expect(wrapper.find('.before').exists()).toBe(true);
    expect(wrapper.find('.after').exists()).toBe(true);
  });
});
