/** A period between two days, as `YYYY-MM-DD` strings. Both days are part of the period. */
export interface JtDateRange {
  start: string;
  end: string;
}

/** A period between two moments. */
export interface JtDateTimeRange {
  start: Date;
  end: Date;
}

/** A shortcut beside a range picker's calendar, such as "This month". */
export interface JtRangePreset<T = JtDateRange> {
  label: string;
  /** The range to pick, or a function returning it (called each time the picker opens). */
  range: T | (() => T);
}

/** Return `true` for a day that can't be picked, such as a weekend or a holiday. */
export type JtDisabledDate = (date: Date) => boolean;
