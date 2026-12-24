const THEME_COLORS = ['primary', 'secondary', 'success', 'danger', 'warning', 'info'];

/** A CSS color from a theme color name (`'success'`) or any CSS color, which is kept as it is. */
export function toCssColor(color: string): string {
  return THEME_COLORS.includes(color) ? `var(--color-jt-${color})` : color;
}
