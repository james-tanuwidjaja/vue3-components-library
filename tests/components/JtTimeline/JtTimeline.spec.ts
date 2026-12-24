import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtTimeline from '@/components/JtTimeline/JtTimeline.vue';
import type { JtTimelineItem } from '@/types';

const items: JtTimelineItem[] = [
  { title: 'Sent', date: new Date(2026, 11, 14, 9, 5), description: 'To Finance' },
  { title: 'Approved', date: '2026-12-14T16:30', color: 'success', icon: 'mdi mdi-check' },
  { title: 'Paid', date: '2026-12-16' },
  { title: 'Archive', date: 'next week', pending: true },
];

describe('JtTimeline', () => {
  it('shows events in order with dates in the library formats', () => {
    const w = mount(JtTimeline, { props: { items, label: 'History' } });
    expect(w.find('ol').attributes('aria-label')).toBe('History');
    expect(w.findAll('.jt-timeline__title').map((n) => n.text())).toEqual([
      'Sent',
      'Approved',
      'Paid',
      'Archive',
    ]);
    expect(w.findAll('time').map((n) => n.text())).toEqual([
      '14/12/2026 09:05',
      '14/12/2026 16:30',
      '16/12/2026',
      'next week',
    ]);
    expect(w.findAll('time')[2].attributes('datetime')).toBe('2026-12-16');
  });

  it('colors markers, shows icons and marks pending events', () => {
    const w = mount(JtTimeline, { props: { items } });
    const rows = w.findAll('.jt-timeline__item');
    expect(rows[1].attributes('style')).toContain('var(--color-jt-success)');
    expect(rows[1].find('i.mdi-check').exists()).toBe(true);
    expect(rows[3].classes()).toContain('jt-timeline__item--pending');
  });

  it('groups by day with the time on each event', () => {
    const w = mount(JtTimeline, { props: { items: items.slice(0, 3), groupByDay: true } });
    expect(w.findAll('.jt-timeline__day').map((n) => n.text())).toEqual([
      '14/12/2026',
      '16/12/2026',
    ]);
    expect(w.findAll('time').map((n) => n.text())).toEqual(['09:05', '16:30']);
    expect(w.findAll('ol')[0].attributes('aria-label')).toBe('14/12/2026');
  });

  it('uses its own formats and the slots', () => {
    const w = mount(JtTimeline, {
      props: { items: items.slice(0, 1), dateTimeFormat: 'DD MMM HH:mm' },
      slots: { description: `<template #description="{ item }">by {{ item.title }}</template>` },
    });
    expect(w.find('time').text()).toBe('14 Dec 09:05');
    expect(w.find('.jt-timeline__description').text()).toBe('by Sent');
  });

  it('shows the empty text', () => {
    expect(mount(JtTimeline).text()).toBe('No events yet');
  });
});
