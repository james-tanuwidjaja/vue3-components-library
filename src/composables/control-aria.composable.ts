import { useAttrs } from 'vue';

/** Attributes that name or describe a field's control. They belong on it, not on its wrapper. */
const CONTROL_ARIA: string[] = ['aria-label', 'aria-labelledby', 'aria-describedby'];

export interface ControlAria {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

/**
 * Splits a field's fallthrough attributes: `aria-label`, `aria-labelledby` and `aria-describedby`
 * go to the control (the input or combobox), the rest (class, style, data-*) stay on the wrapper.
 * Use with `defineOptions({ inheritAttrs: false })`. Both return functions, not computeds:
 * attrs aren't reactive, and the template re-runs these on every render.
 */
export function useControlAria() {
  const attrs = useAttrs();

  /** Attributes for the field's root element. */
  const rootAttrs = (): Record<string, unknown> =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => !CONTROL_ARIA.includes(key)));

  /**
   * ARIA attributes for the control. `labelId` is the id of the field's visible label: the
   * control is named by it unless an `aria-label` or `aria-labelledby` was passed.
   */
  const controlAria = (labelId?: string): ControlAria => {
    const label = attrs['aria-label'] as string | undefined;
    return {
      'aria-label': label,
      'aria-labelledby':
        (attrs['aria-labelledby'] as string | undefined) ?? (label ? undefined : labelId),
      'aria-describedby': attrs['aria-describedby'] as string | undefined,
    };
  };

  return { rootAttrs, controlAria };
}
