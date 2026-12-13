import { computed, inject } from 'vue';

import { JT_FORM_KEY } from '@/constants';
import { useField } from './field.composable';
import type { ValidationRule } from '@/types';

/** A range being read from or written to the bound data; either end can be missing. */
export interface RangeEnds<T> {
  start: T | null;
  end: T | null;
}

interface CompleteRange<T> {
  start: T;
  end: T;
}

interface UseRangeFieldParams<T> {
  /** The component's props (read lazily, so they stay reactive). */
  props: {
    readonly modelValue?: CompleteRange<T> | null;
    readonly start?: T | null;
    readonly end?: T | null;
    readonly name?: string;
    readonly startName?: string;
    readonly endName?: string;
    readonly rules?: ValidationRule<any>[];
    readonly errorMessages?: string;
  };
  /** Emit the new value in every bound form: the object, and the two separate ends. */
  write: (value: CompleteRange<T> | null, ends: RangeEnds<T>) => void;
}

/**
 * Field behaviour for a range bound either as one object (`v-model`) or as two values
 * (`v-model:start` and `v-model:end`, for data that keeps them in separate fields).
 * Internal: shared by the range pickers.
 */
export function useRangeField<T extends string | Date>({ props, write }: UseRangeFieldParams<T>) {
  const form = inject(JT_FORM_KEY, null);

  const toEnds = (value: unknown): RangeEnds<T> => {
    const range = value as Partial<RangeEnds<T>> | null | undefined;
    return { start: range?.start || null, end: range?.end || null };
  };
  const toRange = ({ start, end }: RangeEnds<T>): CompleteRange<T> | null =>
    start && end ? { start, end } : null;

  const ends = computed<RangeEnds<T>>(() =>
    props.start !== undefined || props.end !== undefined
      ? toEnds({ start: props.start, end: props.end })
      : toEnds(props.modelValue),
  );
  /** The bound range, or `null` while either end is missing. */
  const range = computed(() => toRange(ends.value));

  function setEnds(next: RangeEnds<T>): void {
    write(toRange(next), next);
  }

  const mountedWith = ends.value;

  function initialEnds(): RangeEnds<T> {
    const whole = form?.getInitialValue(props.name);
    if (whole !== undefined) return toEnds(whole);

    const start = form?.getInitialValue(props.startName);
    const end = form?.getInitialValue(props.endName);
    if (start !== undefined || end !== undefined) return toEnds({ start, end });

    return { ...mountedWith };
  }

  const field = useField<RangeEnds<T>>({
    getValue: () => ends.value,
    setValue: setEnds,
    // Rules get what `v-model` holds, so a half-filled range counts as empty.
    rules: () => props.rules?.map((rule) => () => rule(range.value)),
    name: () => props.name,
    errorMessage: () => props.errorMessages,
    initialValue: initialEnds,
  });

  return { ...field, ends, range, setEnds };
}
