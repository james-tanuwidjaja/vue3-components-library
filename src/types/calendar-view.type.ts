/** One event of a `JtCalendarView`. Extra fields are kept and reach the slot and the events. */
export interface JtCalendarEvent {
  /** Stable key. */
  id: string | number;
  title: string;
  /** First day as `YYYY-MM-DD` (an all-day event), or a `Date` to show the start time too. */
  start: string | Date;
  /** Last day, included. Leave out for an event that ends on the day it starts. */
  end?: string | Date | null;
  /** A theme color name or any CSS color. Defaults to the primary color. */
  color?: string;
  [field: string]: any;
}

/** First day of the week, as in `Date.getDay()`: 0 is Sunday, 1 is Monday. */
export type JtWeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;
