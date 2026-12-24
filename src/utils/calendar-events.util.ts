import { differenceInCalendarDays, isValid, parseISO, startOfDay } from 'date-fns';

import type { JtCalendarEvent } from '@/types';

/** An event with its days worked out. */
export interface PlacedEvent {
  event: JtCalendarEvent;
  /** First day, at midnight. */
  first: Date;
  /** Last day, at midnight; the same as `first` for a one-day event. */
  last: Date;
  /** Start with its time, when the event has one. */
  time: Date | null;
}

/** The part of an event that falls in one week. */
export interface EventSegment {
  placed: PlacedEvent;
  /** Column of its first day in the week, from 0. */
  from: number;
  /** Number of days it takes in the week. */
  span: number;
  /** Line it is drawn on, from 0. */
  lane: number;
  /** It began before this week. */
  continued: boolean;
  /** It goes on after this week. */
  continues: boolean;
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = typeof value === 'string' ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

/** Works out each event's days; events without a valid start are left out. Sorted for display. */
export function placeEvents(events: JtCalendarEvent[]): PlacedEvent[] {
  const list: PlacedEvent[] = [];
  for (const event of events) {
    const start = toDate(event.start);
    if (!start) continue;
    const first = startOfDay(start);
    const end = toDate(event.end);
    const last = end && end > first ? startOfDay(end) : first;
    const hasTime = typeof event.start !== 'string' || event.start.length > 10;
    list.push({ event, first, last, time: hasTime ? start : null });
  }
  const length = (p: PlacedEvent) => differenceInCalendarDays(p.last, p.first);
  // Longer events first on the same day, then by time, so bars line up at the top.
  return list.sort(
    (a, b) =>
      a.first.getTime() - b.first.getTime() ||
      length(b) - length(a) ||
      (a.time?.getTime() ?? 0) - (b.time?.getTime() ?? 0),
  );
}

/** Cuts the events to one week (its seven days from `weekStart`) and gives each a free line. */
export function weekSegments(events: PlacedEvent[], weekStart: Date): EventSegment[] {
  const segments: EventSegment[] = [];
  /** The first free column of each line. */
  const free: number[] = [];
  const cut = events
    .map((placed) => ({
      placed,
      start: differenceInCalendarDays(placed.first, weekStart),
      end: differenceInCalendarDays(placed.last, weekStart),
    }))
    .filter(({ start, end }) => start <= 6 && end >= 0)
    // Stable: events that began before this week come first, the rest keep their order.
    .sort((a, b) => Math.max(a.start, 0) - Math.max(b.start, 0));
  for (const { placed, start, end } of cut) {
    const from = Math.max(start, 0);
    const to = Math.min(end, 6);
    let lane = free.findIndex((column) => column <= from);
    if (lane < 0) lane = free.length;
    free[lane] = to + 1;
    segments.push({
      placed,
      from,
      span: to - from + 1,
      lane,
      continued: start < 0,
      continues: end > 6,
    });
  }
  return segments;
}
