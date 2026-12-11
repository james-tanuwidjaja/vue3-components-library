import type { JtButtonColor } from '@/types';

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
