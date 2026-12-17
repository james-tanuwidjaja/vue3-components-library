import type { JtProgressColor } from './progress.type';

/** Kind of chart `JtChart` draws. `area` is a line chart filled down to the axis. */
export type JtChartType = 'line' | 'area' | 'bar' | 'pie' | 'doughnut';

/** Color of a `JtChart` series: a theme color name or any hex or `rgb()` color. */
export type JtChartColor = JtProgressColor | (string & {});

/** One series of a `JtChart`. */
export interface JtChartDataset {
  /** Name of the series, shown in the legend and the tooltip. */
  label: string;
  /** One value per label. `null` leaves a gap. */
  data: (number | null)[];
  /** Series color. Defaults to the theme colors in turn: primary, info, success, warning, danger, secondary. */
  color?: JtChartColor;
  /**
   * Chart.js dataset options for this series, merged over the ones `JtChart` sets, such as
   * `{ borderDash: [4, 4] }` or `{ type: 'line' }` for a line over bars.
   */
  options?: Record<string, unknown>;
}

/** Payload of `JtChart`'s `point-click` event. */
export interface JtChartPointClickEvent {
  /** Position of the series in `datasets`. */
  datasetIndex: number;
  /** Position of the point in `labels`. */
  index: number;
  /** The label at that position. */
  label: string | number;
  /** The value of the point. */
  value: number | null;
}

/** The chart instance Chart.js returns, as far as `JtChart` uses it. */
export interface JtChartInstance {
  data: any;
  options: any;
  update: (...args: any[]) => void;
  destroy: () => void;
  getElementsAtEventForMode: (...args: any[]) => { datasetIndex: number; index: number }[];
}

/**
 * The Chart.js `Chart` class, passed to `createJt({ chart: Chart })` or to `JtChart`'s `library`
 * prop. The library doesn't import Chart.js itself, so apps that don't draw charts don't need it.
 */
export type JtChartLibrary = new (canvas: HTMLCanvasElement, config: any) => JtChartInstance;
