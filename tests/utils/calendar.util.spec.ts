import { describe, it, expect } from 'vitest';
import { isWeekend } from 'date-fns';

import {
  builtInPresets,
  countDays,
  fitPreset,
  isDayDisabled,
  isMonthDisabled,
  monthDays,
  toLimitDate,
  yearList,
  yearMonths,
} from '@/utils/calendar.util';
import { formatISODate } from '@/utils/date.util';

// June 2026; the 1st is a Monday.
const day = (d: number, h = 0, m = 0) => new Date(2026, 5, d, h, m);

describe('monthDays', () => {
  it('covers the month in whole weeks', () => {
    const days = monthDays(day(15));
    expect(days).toHaveLength(35);
    expect(days[0]!.key).toBe('2026-05-31');
    expect(days[0]!.inMonth).toBe(false);
    expect(days.filter((d) => d.inMonth)).toHaveLength(30);
  });
});

describe('isDayDisabled', () => {
  it('applies min, max and disabledDate', () => {
    const limits = { min: day(5, 12), max: day(20), disabledDate: isWeekend };
    expect(isDayDisabled(day(4), limits)).toBe(true);
    expect(isDayDisabled(day(5), limits)).toBe(false);
    expect(isDayDisabled(day(6), limits)).toBe(true);
    expect(isDayDisabled(day(22), limits)).toBe(true);
  });
});

describe('countDays and toLimitDate', () => {
  it('counts both ends in either order', () => {
    expect(countDays(day(1), day(1))).toBe(1);
    expect(countDays(day(7), day(1))).toBe(7);
  });

  it('reads Date and YYYY-MM-DD limits', () => {
    expect(toLimitDate('2026-06-05')).toEqual(day(5));
    expect(toLimitDate(day(5))).toEqual(day(5));
    expect(toLimitDate('nope')).toBeUndefined();
    expect(toLimitDate(undefined)).toBeUndefined();
  });
});

describe('builtInPresets', () => {
  it('works out each shortcut from today', () => {
    const list = builtInPresets(day(10, 9)).map(
      (p) => `${p.label}: ${formatISODate(p.start)} ${formatISODate(p.end)}`,
    );
    expect(list).toEqual([
      'Today: 2026-06-10 2026-06-10',
      'Yesterday: 2026-06-09 2026-06-09',
      'Last 7 days: 2026-06-04 2026-06-10',
      'Last 30 days: 2026-05-12 2026-06-10',
      'This month: 2026-06-01 2026-06-30',
      'Last month: 2026-05-01 2026-05-31',
    ]);
  });
});

describe('fitPreset', () => {
  const june = { label: 'June', start: day(1), end: day(30, 23, 59) };

  it('cuts a shortcut to min and max', () => {
    expect(fitPreset(june, { min: day(3), max: day(10, 14) })).toEqual({
      label: 'June',
      start: day(3),
      end: day(10, 14),
      disabled: false,
    });
  });

  it('is disabled when nothing is left or the length is wrong', () => {
    expect(fitPreset(june, { max: new Date(2026, 4, 1) }).disabled).toBe(true);
    expect(fitPreset(june, { maxDays: 29 }).disabled).toBe(true);
    expect(fitPreset(june, { minDays: 31 }).disabled).toBe(true);
    expect(fitPreset(june, { disabledDate: () => true }).disabled).toBe(true);
    expect(fitPreset({ ...june, end: new Date(NaN) }, {}).disabled).toBe(true);
  });

  it('moves the ends off blocked days but keeps the ones in between', () => {
    const fitted = fitPreset(
      { label: 'x', start: day(6), end: day(21, 23, 59) },
      { disabledDate: isWeekend },
    );
    expect(formatISODate(fitted.start)).toBe('2026-06-08');
    expect(formatISODate(fitted.end)).toBe('2026-06-19');
    expect(fitted.disabled).toBe(false);
  });
});

describe('isMonthDisabled', () => {
  it('blocks a month outside min and max', () => {
    const limits = { min: day(10), max: new Date(2026, 7, 5) };
    expect(isMonthDisabled(new Date(2026, 4, 1), limits)).toBe(true);
    expect(isMonthDisabled(new Date(2026, 5, 1), limits)).toBe(false);
    expect(isMonthDisabled(new Date(2026, 7, 1), limits)).toBe(false);
    expect(isMonthDisabled(new Date(2026, 8, 1), limits)).toBe(true);
  });

  it('blocks a month when disabledDate leaves no day in it', () => {
    const onlyJune = (date: Date) => date.getMonth() !== 5;
    expect(isMonthDisabled(new Date(2026, 4, 1), { disabledDate: onlyJune })).toBe(true);
    expect(isMonthDisabled(new Date(2026, 5, 1), { disabledDate: onlyJune })).toBe(false);
    // Only the days within min and max count.
    const firstWeekOnly = (date: Date) => date.getDate() > 7;
    expect(isMonthDisabled(day(1), { min: day(8), disabledDate: firstWeekOnly })).toBe(true);
  });
});

describe('yearMonths', () => {
  it('lists the twelve months, marking this month and the blocked ones', () => {
    const months = yearMonths(2026, { min: day(10) }, day(15));
    expect(months.map((m) => m.label)).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]);
    expect(months[5]).toMatchObject({ key: '2026-06', name: 'June 2026', isCurrent: true });
    expect(months.filter((m) => m.disabled).map((m) => m.key)).toEqual([
      '2026-01',
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
    ]);
  });
});

describe('yearList', () => {
  it('goes from the year of min to the year of max', () => {
    const years = yearList(2026, { min: new Date(2020, 3, 1), max: new Date(2030, 0, 1) }, day(1));
    expect(years.map((y) => y.key)).toEqual(Array.from({ length: 11 }, (_, i) => String(2020 + i)));
    expect(years.some((y) => y.disabled)).toBe(false);
    expect(years.find((y) => y.isCurrent)?.key).toBe('2026');
  });

  it('without limits, goes 100 years back and 50 ahead, and always includes the shown year', () => {
    const years = yearList(2026, {}, day(1));
    expect(years[0].key).toBe('1926');
    expect(years.at(-1)?.key).toBe('2076');
    expect(yearList(1800, {}, day(1))[0].key).toBe('1800');
  });

  it('includes a shown year outside min and max, disabled', () => {
    const years = yearList(2010, { min: new Date(2020, 0, 1) }, day(1));
    expect(years[0]).toMatchObject({ key: '2010', disabled: true });
    expect(years.find((y) => y.key === '2020')?.disabled).toBe(false);
  });
});
