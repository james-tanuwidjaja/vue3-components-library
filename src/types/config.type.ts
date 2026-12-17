import type { JtChartLibrary } from './chart.type';
import type { JtDensity, JtTheme } from './common.type';

/** Configurable color palette. Any omitted color falls back to the built-in default. */
export interface JtThemeColors {
  primary?: string;
  primaryHover?: string;
  onPrimary?: string;
  surface?: string;
  surfaceMuted?: string;
  onSurface?: string;
  border?: string;
  muted?: string;
  error?: string;
  success?: string;
  successHover?: string;
  onSuccess?: string;
  warning?: string;
  warningHover?: string;
  onWarning?: string;
  danger?: string;
  dangerHover?: string;
  onDanger?: string;
  info?: string;
  infoHover?: string;
  onInfo?: string;
  secondary?: string;
  secondaryHover?: string;
  onSecondary?: string;
}

export interface JtThemeOptions {
  /** Theme applied on install. Defaults to `'light'`. */
  defaultTheme?: JtTheme;
  /** Color overrides written to the document root as CSS variables. */
  colors?: JtThemeColors;
  /** Base border radius, e.g. `'0.5rem'`. */
  radius?: string;
}

export interface JtMoneyOptions {
  /**
   * Text shown before an amount in money table columns and as the `JtMoneyField` prefix, e.g.
   * `'Rp '` or `'$'` (include a trailing space if you want one). Defaults to `''`.
   */
  symbol?: string;
  /** Thousands separator. Defaults to `'.'`. */
  thousands?: string;
  /** Decimal separator. Defaults to `','`. */
  decimal?: string;
  /** Number of decimal places. Defaults to `2`. */
  precision?: number;
}

export interface JtLocaleOptions {
  /** Default display date format (date tokens, e.g. `DD/MM/YYYY`). Defaults to `'DD/MM/YYYY'`. */
  dateFormat?: string;
  /**
   * Default time display format, e.g. `'hh:mm a'` for a 12-hour clock. Defaults to `'HH:mm'`.
   * Also used in `dateTimeFormat` when you don't set that one.
   */
  timeFormat?: string;
  /** Default datetime display format. Defaults to `'DD/MM/YYYY HH:mm'`. */
  dateTimeFormat?: string;
  /** Money formatting defaults. */
  money?: JtMoneyOptions;
}

/** Global default props, overridable per component instance. */
export interface JtGlobalDefaults {
  density?: JtDensity;
}

/**
 * Default props keyed by component name (e.g. `JtButton`), plus a `global` bucket that
 * applies to every component. Values are merged underneath explicit props at runtime.
 */
export interface JtDefaults {
  global?: JtGlobalDefaults;
  [componentName: string]: Record<string, unknown> | JtGlobalDefaults | undefined;
}

/** Options passed to `createJt()`. Everything is optional. */
export interface JtOptions {
  theme?: JtThemeOptions;
  locale?: JtLocaleOptions;
  defaults?: JtDefaults;
  /**
   * The Chart.js `Chart` class that `JtChart` draws with (since 0.18.0). Chart.js is an optional
   * peer dependency: install it and register what you use, e.g.
   * `import { Chart, registerables } from 'chart.js'; Chart.register(...registerables);`.
   */
  chart?: JtChartLibrary;
}

/** Fully-resolved, reactive configuration provided to every component. */
export interface JtResolvedConfig {
  theme: {
    defaultTheme: JtTheme;
    colors: JtThemeColors;
    radius?: string;
  };
  locale: {
    dateFormat: string;
    dateTimeFormat: string;
    timeFormat: string;
    money: Required<JtMoneyOptions>;
  };
  defaults: JtDefaults;
  /** The Chart.js `Chart` class for `JtChart`, when the app passed one. */
  chart?: JtChartLibrary;
}
