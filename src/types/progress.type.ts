import type { JtSize } from './common.type';

/** How a `JtProgress` is drawn: a horizontal bar (`linear`) or a ring (`circular`). */
export type JtProgressVariant = 'linear' | 'circular';

/** Semantic color of a `JtProgress` or `JtSpinner`. */
export type JtProgressColor = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

/**
 * Size of a `JtProgress`: a name, or a number of pixels (the bar's thickness for `linear`,
 * the ring's diameter for `circular`).
 */
export type JtProgressSize = JtSize | number;

/** Size of a `JtSpinner`: a name, or its diameter in pixels. */
export type JtSpinnerSize = JtSize | number;
