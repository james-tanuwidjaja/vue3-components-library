import {
  addDays,
  addMonths,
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
import type { JtDisabledDate, JtWeekDay } from '@/types';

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

/** The whole weeks that cover a month, for a seven-column grid. Weeks start on Sunday by default. */
export function monthDays(month: Date, weekStartsOn: JtWeekDay = 0): CalendarDay[] {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn }),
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

/** Which view a calendar shows: its days, the month grid or the year list. */
export type CalendarView = 'day' | 'month' | 'year';

/** A month in the month grid or a year in the year list. */
export interface CalendarPeriod {
  key: string;
  /** The first day of the month, or 1 January of the year. */
  date: Date;
  label: string;
  /** Full name, for screen readers: "December 2026", "2026". */
  name: string;
  isCurrent: boolean;
  disabled: boolean;
}

/** Whether no day of a month can be picked. */
export function isMonthDisabled(month: Date, limits: DayLimits): boolean {
  let from = startOfMonth(month);
  let to = endOfMonth(month);
  if (limits.min && isAfter(startOfDay(limits.min), from)) from = startOfDay(limits.min);
  if (limits.max && isBefore(limits.max, to)) to = limits.max;
  if (isAfter(from, to)) return true;
  if (!limits.disabledDate) return false;
  for (let date = from; !isAfter(date, to); date = addDays(date, 1)) {
    if (!limits.disabledDate(date)) return false;
  }
  return true;
}

/** The twelve months of a year, for a three-column grid. */
export function yearMonths(year: number, limits: DayLimits, now = new Date()): CalendarPeriod[] {
  const start = new Date(year, 0, 1);
  return Array.from({ length: 12 }, (_, i) => {
    const date = addMonths(start, i);
    return {
      key: format(date, 'yyyy-MM'),
      date,
      label: format(date, 'MMM'),
      name: format(date, 'MMMM yyyy'),
      isCurrent: isSameMonth(date, now),
      disabled: isMonthDisabled(date, limits),
    };
  });
}

/** Years shown before and after this year when `min` or `max` is not set. */
export const YEARS_BEFORE = 100;
export const YEARS_AFTER = 50;

/**
 * The years for the year list: from the year of `min` to the year of `max`, or 100 years back and
 * 50 ahead when they aren't set, always including `shown`. Only `min` and `max` disable a year;
 * the month grid then shows which of its months `disabledDate` leaves.
 */
export function yearList(shown: number, limits: DayLimits, now = new Date()): CalendarPeriod[] {
  const thisYear = now.getFullYear();
  const minYear = limits.min?.getFullYear();
  const maxYear = limits.max?.getFullYear();
  const first = Math.min(minYear ?? thisYear - YEARS_BEFORE, shown);
  const last = Math.max(maxYear ?? thisYear + YEARS_AFTER, shown);
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const year = first + i;
    return {
      key: String(year),
      date: new Date(year, 0, 1),
      label: String(year),
      name: String(year),
      isCurrent: year === thisYear,
      disabled:
        (minYear !== undefined && year < minYear) || (maxYear !== undefined && year > maxYear),
    };
  });
}
