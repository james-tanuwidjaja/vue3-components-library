import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameMonth,
  isToday,
  isValid,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';

import { parseISODate } from './date.util';
import type { JtDisabledDate } from '@/types';

export interface CalendarDay {
  key: string;
  date: Date;
  label: string;
  inMonth: boolean;
  isToday: boolean;
}

export interface DayLimits {
  min?: Date;
  max?: Date;
  disabledDate?: JtDisabledDate;
}

/** A range picker shortcut with its dates worked out. */
export interface ResolvedPreset {
  label: string;
  start: Date;
  end: Date;
}

export interface RangeLimits extends DayLimits {
  /** Fewest days in a range, counting both ends. */
  minDays?: number;
  /** Most days in a range, counting both ends. */
  maxDays?: number;
}

/** A shortcut cut to what can be picked; `disabled` when nothing is left of it. */
export interface FittedPreset extends ResolvedPreset {
  disabled: boolean;
}

/** The whole weeks that cover a month, for a seven-column grid. */
export function monthDays(month: Date): CalendarDay[] {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  }).map((date) => ({
    key: format(date, 'yyyy-MM-dd'),
    date,
    label: format(date, 'd'),
    inMonth: isSameMonth(date, month),
    isToday: isToday(date),
  }));
}

/** Two-letter weekday names, in the order of the grid's columns. */
export function weekdayLabels(): string[] {
  const start = startOfWeek(new Date());
  return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'EEEEEE'));
}

/** Whether a day can't be picked: outside `min`/`max`, or blocked by `disabledDate`. */
export function isDayDisabled(date: Date, { min, max, disabledDate }: DayLimits): boolean {
  if (min && isBefore(date, startOfDay(min))) return true;
  if (max && isAfter(date, max)) return true;
  return disabledDate?.(date) ?? false;
}

/** Number of days in a range, counting both ends. */
export function countDays(start: Date, end: Date): number {
  return Math.abs(differenceInCalendarDays(end, start)) + 1;
}

/** Read a `min`/`max` prop: a `Date`, or a `YYYY-MM-DD` string. */
export function toLimitDate(value: Date | string | undefined): Date | undefined {
  if (!value) return undefined;
  return typeof value === 'string' ? (parseISODate(value) ?? undefined) : value;
}

/** The shortcuts shown by the `presets` prop on its own. Each range covers whole days. */
export function builtInPresets(now = new Date()): ResolvedPreset[] {
  const days = (label: string, from: Date, to: Date): ResolvedPreset => ({
    label,
    start: startOfDay(from),
    end: endOfDay(to),
  });
  const lastMonth = subMonths(now, 1);
  return [
    days('Today', now, now),
    days('Yesterday', addDays(now, -1), addDays(now, -1)),
    days('Last 7 days', addDays(now, -6), now),
    days('Last 30 days', addDays(now, -29), now),
    days('This month', startOfMonth(now), endOfMonth(now)),
    days('Last month', startOfMonth(lastMonth), endOfMonth(lastMonth)),
  ];
}

/**
 * Cut a shortcut to the limits: to `min` and `max`, and past blocked days at either end (blocked
 * days in between are fine). It is disabled when that leaves no range, or one of the wrong length.
 */
export function fitPreset(preset: ResolvedPreset, limits: RangeLimits): FittedPreset {
  const { label } = preset;
  let { start, end } = preset;
  if (!isValid(start) || !isValid(end)) return { label, start, end, disabled: true };

  if (limits.min && start < limits.min) start = limits.min;
  if (limits.max && end > limits.max) end = limits.max;
  while (start <= end && limits.disabledDate?.(startOfDay(start))) {
    start = startOfDay(addDays(start, 1));
  }
  while (start <= end && limits.disabledDate?.(startOfDay(end))) {
    end = endOfDay(addDays(end, -1));
  }

  const days = countDays(start, end);
  const disabled =
    start > end || days < (limits.minDays ?? 1) || days > (limits.maxDays ?? Infinity);
  return { label, start, end, disabled };
}
