import { describe, it, expect } from 'vitest';

import { placeEvents, weekSegments } from '@/utils/calendar-events.util';

const SUNDAY = new Date(2026, 11, 13);

describe('placeEvents', () => {
  it('sorts by day, longer events first, then by time', () => {
    const ids = placeEvents([
      { id: 'late', title: '', start: new Date(2026, 11, 14, 15) },
      { id: 'early', title: '', start: '2026-12-14T09:00' },
      { id: 'long', title: '', start: '2026-12-14', end: '2026-12-16' },
      { id: 'before', title: '', start: '2026-12-13' },
    ]).map((p) => p.event.id);
    expect(ids).toEqual(['before', 'long', 'early', 'late']);
  });

  it('keeps the time only for events that have one, and drops invalid starts', () => {
    const placed = placeEvents([
      { id: 1, title: '', start: '2026-12-14' },
      { id: 2, title: '', start: '2026-12-14T09:30' },
      { id: 3, title: '', start: 'soon' },
    ]);
    expect(placed.map((p) => p.time?.getHours() ?? null)).toEqual([null, 9]);
  });

  it('treats an end before the start as a one-day event', () => {
    const [p] = placeEvents([{ id: 1, title: '', start: '2026-12-14', end: '2026-12-10' }]);
    expect(p.last).toEqual(p.first);
  });
});

describe('weekSegments', () => {
  it('cuts an event to the week and marks where it goes on', () => {
    const events = placeEvents([{ id: 1, title: '', start: '2026-12-10', end: '2026-12-25' }]);
    expect(weekSegments(events, SUNDAY)[0]).toMatchObject({
      from: 0,
      span: 7,
      continued: true,
      continues: true,
    });
    expect(weekSegments(events, new Date(2026, 11, 20))[0]).toMatchObject({
      from: 0,
      span: 6,
      continues: false,
    });
  });

  it('puts overlapping events on separate lines and reuses a free one', () => {
    const events = placeEvents([
      { id: 'a', title: '', start: '2026-12-13', end: '2026-12-15' },
      { id: 'b', title: '', start: '2026-12-14' },
      { id: 'c', title: '', start: '2026-12-16' },
    ]);
    expect(weekSegments(events, SUNDAY).map((s) => [s.placed.event.id, s.lane])).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 0],
    ]);
  });
});
