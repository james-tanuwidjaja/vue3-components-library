import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtStatCard from '@/components/JtStatCard/JtStatCard.vue';
import { createJt } from '@/plugin';

const value = (props: Record<string, unknown>, options = {}) =>
  mount(JtStatCard, { props, global: { plugins: [createJt(options)] } })
    .find('.jt-stat-card__value')
    .text();

describe('JtStatCard', () => {
  it('shows the label and is named by it', () => {
    const wrapper = mount(JtStatCard, { props: { label: 'Orders', value: 12 } });
    const id = wrapper.find('.jt-stat-card__label').attributes('id');
    expect(wrapper.find('section').attributes('aria-labelledby')).toBe(id);
    expect(wrapper.find('.jt-stat-card__label').text()).toBe('Orders');
    expect(wrapper.classes()).toContain('jt-stat-card--outlined');
  });

  it('formats numbers, money and percentages with the locale separators', () => {
    expect(value({ value: 1284000 })).toBe('1.284.000');
    expect(
      value({ value: 84210.5, format: 'money' }, { locale: { money: { symbol: 'Rp ' } } }),
    ).toBe('Rp 84.210,50');
    expect(value({ value: 12.345, format: 'percent' })).toBe('12,3%');
    expect(value({ value: 1.5, precision: 2 })).toBe('1,50');
    expect(value({ value: 3, format: (v: number) => `${v} days` })).toBe('3 days');
  });

  it('shows a string as it is and an en dash without a value', () => {
    expect(value({ value: 'N/A' })).toBe('N/A');
    expect(value({})).toBe('\u2013');
  });

  it('colors a rise as good and a fall as bad, with words for screen readers', () => {
    const up = mount(JtStatCard, { props: { value: 1, trend: 12.4, trendLabel: 'vs last month' } });
    expect(up.find('.jt-stat-card__trend').classes()).toContain('jt-stat-card__trend--good');
    expect(up.find('.jt-stat-card__trend').text()).toBe('Up +12,4%');
    expect(up.find('.jt-stat-card__trend-label').text()).toBe('vs last month');

    const down = mount(JtStatCard, { props: { value: 1, trend: -3 } });
    expect(down.find('.jt-stat-card__trend').classes()).toContain('jt-stat-card__trend--bad');
    expect(down.find('.jt-stat-card__trend').text()).toBe('Down -3,0%');

    const flat = mount(JtStatCard, { props: { value: 1, trend: 0 } });
    expect(flat.find('.jt-stat-card__trend').classes()).toContain('jt-stat-card__trend--neutral');
    expect(flat.find('.jt-stat-card__arrow').exists()).toBe(false);
  });

  it('invert-trend swaps the colors', () => {
    const wrapper = mount(JtStatCard, { props: { value: 1, trend: 8, invertTrend: true } });
    expect(wrapper.find('.jt-stat-card__trend').classes()).toContain('jt-stat-card__trend--bad');
  });

  it('draws a sparkline from two or more values', () => {
    const wrapper = mount(JtStatCard, {
      props: { value: 1, sparkline: [1, 3, 2], sparklineColor: 'success' },
    });
    const svg = wrapper.find('.jt-stat-card__sparkline');
    expect(svg.classes()).toContain('jt-stat-card__sparkline--success');
    expect(svg.attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.jt-stat-card__spark-line').attributes('d')).toBe(
      'M0.00,30.00L50.00,2.00L100.00,16.00',
    );
    expect(
      mount(JtStatCard, { props: { sparkline: [4] } })
        .find('svg')
        .exists(),
    ).toBe(false);
  });

  it('shows skeletons while loading', () => {
    const wrapper = mount(JtStatCard, { props: { label: 'Revenue', value: 5, loading: true } });
    expect(wrapper.find('.jt-stat-card__value').exists()).toBe(false);
    expect(wrapper.findAll('.jt-skeleton').length).toBe(2);
  });

  it('renders the icon, value and footer slots', () => {
    const wrapper = mount(JtStatCard, {
      props: { value: 7, variant: 'elevated' },
      slots: {
        icon: '<i class="mdi mdi-cart" />',
        value: `<template #value="{ formatted }"><strong>{{ formatted }} orders</strong></template>`,
        footer: 'Updated just now',
      },
    });
    expect(wrapper.classes()).toContain('jt-stat-card--elevated');
    expect(wrapper.find('.jt-stat-card__icon .mdi-cart').exists()).toBe(true);
    expect(wrapper.find('.jt-stat-card__value').text()).toBe('7 orders');
    expect(wrapper.find('.jt-stat-card__footer').text()).toBe('Updated just now');
  });
});
