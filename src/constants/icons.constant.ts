import type { JtButtonColor, JtEmptyStateType } from '@/types';

/** SVG paths (24×24, stroked) of the icons toasts and confirm dialogs show for each status color. */
export const STATUS_ICON_PATHS: Partial<Record<JtButtonColor, string[]>> = {
  success: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'm8.5 12.5 2.5 2.5 4.5-5'],
  info: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'M12 11v5', 'M12 8h.01'],
  warning: [
    'M10.3 4.2 2.7 17.4A2 2 0 0 0 4.4 20.4h15.2a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z',
    'M12 9.5v4',
    'M12 16.8h.01',
  ],
  danger: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'M12 7.5v5', 'M12 16h.01'],
};

/** SVG paths (24×24, stroked) of `JtEmptyState`'s built-in icons. */
export const EMPTY_STATE_ICON_PATHS: Record<JtEmptyStateType, string[]> = {
  empty: [
    'M22 12h-6l-2 3h-4l-2-3H2',
    'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z',
  ],
  search: ['M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z', 'm20 20-4.75-4.75', 'M9 9l4 4', 'M13 9l-4 4'],
  error: STATUS_ICON_PATHS.warning ?? [],
};
