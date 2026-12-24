/** One event of a `JtTimeline`. Extra fields are kept and reach the slots. */
export interface JtTimelineItem {
  /** Stable key; the position in the list is used when left out. */
  id?: string | number;
  /** What happened, e.g. "Approved by Finance". */
  title: string;
  /** More text under the title. */
  description?: string;
  /**
   * When it happened: a `Date`, a `YYYY-MM-DD` day or an ISO date-time, shown in the
   * `createJt()` formats. Any other text is shown as it is.
   */
  date?: string | Date | null;
  /** Color of the marker: a theme color name or any CSS color. */
  color?: string;
  /** CSS class of an icon-font icon in the marker, e.g. `'mdi mdi-check'`. */
  icon?: string;
  /** Not done yet, e.g. the approvals still to come: a hollow marker and muted text. */
  pending?: boolean;
  [field: string]: any;
}
