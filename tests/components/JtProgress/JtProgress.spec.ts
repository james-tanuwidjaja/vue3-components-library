import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtProgress from '@/components/JtProgress/JtProgress.vue';
import { createJt } from '@/plugin';

describe('JtProgress', () => {
  it('is a linear, primary, md progressbar by default', () => {
    const wrapper = mount(JtProgress, { props: { value: 40, label: 'Uploading' } });
    expect(wrapper.attributes('role')).toBe('progressbar');
    expect(wrapper.attributes('aria-label')).toBe('Uploading');
    expect(wrapper.attributes('aria-valuemin')).toBe('0');
    expect(wrapper.attributes('aria-valuemax')).toBe('100');
    expect(wrapper.attributes('aria-valuenow')).toBe('40');
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-progress--linear', 'jt-progress--primary', 'jt-progress--md']),
    );
    expect(wrapper.classes()).not.toContain('jt-progress--indeterminate');
    expect(wrapper.find('.jt-progress__bar').attributes('style')).toContain('width: 40%');
    expect(wrapper.find('.jt-progress__value').exists()).toBe(false);
  });

  it('measures value against max and keeps it in range', async () => {
    const wrapper = mount(JtProgress, { props: { value: 3, max: 12 } });
    expect(wrapper.find('.jt-progress__bar').attributes('style')).toContain('width: 25%');
    expect(wrapper.attributes('aria-valuemax')).toBe('12');

    await wrapper.setProps({ value: 20 });
    expect(wrapper.attributes('aria-valuenow')).toBe('12');
    expect(wrapper.find('.jt-progress__bar').attributes('style')).toContain('width: 100%');

    await wrapper.setProps({ value: -5 });
    expect(wrapper.attributes('aria-valuenow')).toBe('0');
    expect(wrapper.find('.jt-progress__bar').attributes('style')).toContain('width: 0%');
  });

  it('falls back to a max of 100 when max is 0 or less', () => {
    const wrapper = mount(JtProgress, { props: { value: 50, max: 0 } });
    expect(wrapper.attributes('aria-valuemax')).toBe('100');
    expect(wrapper.find('.jt-progress__bar').attributes('style')).toContain('width: 50%');
  });

  it.each([undefined, null, Number.NaN])('is indeterminate when value is %s', (value) => {
    const wrapper = mount(JtProgress, { props: { value, showValue: true } });
    expect(wrapper.classes()).toContain('jt-progress--indeterminate');
    expect(wrapper.attributes('aria-valuenow')).toBeUndefined();
    expect(wrapper.find('.jt-progress__bar').attributes('style')).toBeUndefined();
    // No number to show.
    expect(wrapper.find('.jt-progress__value').exists()).toBe(false);
  });

  it('shows the rounded percentage with show-value', () => {
    const wrapper = mount(JtProgress, { props: { value: 1, max: 3, showValue: true } });
    expect(wrapper.find('.jt-progress__value').text()).toBe('33%');
  });

  it('replaces the text with the default slot, even without show-value', () => {
    const wrapper = mount(JtProgress, {
      props: { value: 3, max: 10 },
      slots: {
        default: `<template #default="{ value, max, percent }">{{ value }} of {{ max }} files ({{ percent }})</template>`,
      },
    });
    expect(wrapper.find('.jt-progress__value').text()).toBe('3 of 10 files (30)');
  });

  it('draws a ring for the circular variant', async () => {
    const wrapper = mount(JtProgress, {
      props: { value: 75, variant: 'circular', showValue: true },
    });
    expect(wrapper.classes()).toContain('jt-progress--circular');
    const bar = wrapper.find('circle.jt-progress__bar');
    expect(bar.attributes('pathLength')).toBe('100');
    expect(bar.attributes('style')).toContain('stroke-dashoffset: 25');
    expect(wrapper.find('.jt-progress__value').text()).toBe('75%');

    await wrapper.setProps({ value: undefined });
    expect(wrapper.classes()).toContain('jt-progress--indeterminate');
    expect(wrapper.find('circle.jt-progress__bar').attributes('style')).toBeUndefined();
  });

  it('takes a color and a size name or number of pixels', async () => {
    const wrapper = mount(JtProgress, { props: { value: 10, color: 'danger', size: 'lg' } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-progress--danger', 'jt-progress--lg']),
    );
    expect(wrapper.attributes('style')).toBeUndefined();

    await wrapper.setProps({ size: 6 });
    expect(wrapper.classes()).not.toContain('jt-progress--lg');
    expect(wrapper.attributes('style')).toContain('--_progress-size: 6px');
  });

  it('reads variant, color and size from createJt defaults', () => {
    const wrapper = mount(JtProgress, {
      props: { value: 10 },
      global: {
        plugins: [
          createJt({
            defaults: { JtProgress: { variant: 'circular', color: 'success', size: 'sm' } },
          }),
        ],
      },
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-progress--circular', 'jt-progress--success', 'jt-progress--sm']),
    );
  });
});
