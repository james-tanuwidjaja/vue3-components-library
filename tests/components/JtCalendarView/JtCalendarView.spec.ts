import { describe, it, expect, afterEach } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

import JtCalendarView from '@/components/JtCalendarView/JtCalendarView.vue';
import type { JtCalendarEvent } from '@/types';

const events: JtCalendarEvent[] = [
  { id: 1, title: 'Trip', start: '2026-12-10', end: '2026-12-15', color: 'success' },
  { id: 2, title: 'Standup', start: '2026-12-14T09:00' },
  { id: 3, title: 'Review', start: '2026-12-14T11:00' },
  { id: 4, title: 'Dinner', start: '2026-12-14T19:00' },
];

let wrapper: VueWrapper<any>;
afterEach(() => wrapper?.unmount());
const make = (props: Record<string, unknown> = {}, slots = {}) =>
  (wrapper = mount(JtCalendarView as any, {
    props: { month: '2026-12', events, ...props },
    slots,
    attachTo: document.body,
  }));
const day = (label: string) => wrapper.find(`.jt-month__date[aria-label^="${label}"]`);

describe('JtCalendarView', () => {
  it('shows whole weeks of the month, from Sunday or the chosen day', async () => {
    make();
    expect(wrapper.find('.jt-month__title').text()).toBe('December 2026');
    expect(wrapper.findAll('.jt-month__week')).toHaveLength(5);
    expect(wrapper.find('.jt-month__weekdays').text()).toMatch(/^Sun/);
    await wrapper.setProps({ weekStartsOn: 1 });
    expect(wrapper.find('.jt-month__weekdays').text()).toMatch(/^Mon/);
  });

  it('draws a multi-day event once per week, over its days', () => {
    make();
    const bars = wrapper.findAll('.jt-month__event').filter((e) => e.text() === 'Trip');
    expect(bars).toHaveLength(2);
    expect(bars[0].attributes('style')).toContain('2 / 5 / auto / span 3');
    expect(bars[0].classes()).toContain('jt-month__event--continues');
    expect(bars[1].attributes('style')).toContain('2 / 1 / auto / span 3');
    expect(bars[1].classes()).toContain('jt-month__event--continued');
    expect(bars[0].attributes('aria-label')).toBe('Trip, 10 December to 15 December');
  });

  it('pages between months and emits v-model:month', async () => {
    make();
    await wrapper.find('[aria-label="Next month"]').trigger('click');
    expect(wrapper.find('.jt-month__title').text()).toBe('January 2027');
    await wrapper.find('[aria-label="Previous month"]').trigger('click');
    expect(wrapper.emitted('update:month')).toEqual([['2027-01'], ['2026-12']]);
    await wrapper.setProps({ month: '2026-02' });
    expect(wrapper.find('.jt-month__title').text()).toBe('February 2026');
  });

  it('emits day-click once with the day, and event-click with the event', async () => {
    make();
    await day('Wednesday, 16 December 2026').trigger('click');
    expect(wrapper.emitted('day-click')).toEqual([['2026-12-16']]);
    const standup = wrapper.findAll('.jt-month__event').find((e) => e.text().includes('Standup'))!;
    expect(standup.text()).toContain('09:00');
    await standup.trigger('click');
    expect(wrapper.emitted('event-click')).toEqual([[events[1]]]);
    expect(wrapper.emitted('day-click')).toHaveLength(1);
  });

  it('puts events over max-events behind a button that lists the whole day', async () => {
    make({ maxEvents: 2 });
    expect(day('Monday, 14 December 2026').attributes('aria-label')).toContain('4 events');
    const more = wrapper.find('.jt-month__more-button');
    expect(more.text()).toBe('+2 more');
    await more.trigger('click');
    await flushPromises();
    const panel = document.querySelector('.jt-month__panel')!;
    expect(document.activeElement).toBe(panel);
    const list = [...panel.querySelectorAll<HTMLElement>('.jt-month__event')];
    expect(list.map((e) => e.getAttribute('aria-label')?.split(',')[0])).toEqual([
      'Trip',
      'Standup',
      'Review',
      'Dinner',
    ]);
    list[3].click();
    await flushPromises();
    expect(wrapper.emitted('event-click')).toEqual([[events[3]]]);
    expect(document.querySelector('.jt-month__panel')).toBeNull();
  });

  it('renders the event slot', () => {
    make(
      { events: [events[1]] },
      { event: `<template #event="{ event, time }">{{ time }}|{{ event.title }}</template>` },
    );
    expect(wrapper.find('.jt-month__event').text()).toBe('09:00|Standup');
  });
});
