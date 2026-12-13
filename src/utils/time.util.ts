import { formatDate } from './date.util';

const pad = (value: number): string => String(value).padStart(2, '0');

export interface TimeLimits {
  /** Earliest time, `HH:mm`. */
  min?: string;
  /** Latest time, `HH:mm`. */
  max?: string;
  /** Minutes between the times that can be picked. Defaults to `1`. */
  step?: number;
}

/** Minutes since midnight as `HH:mm`. */
export function minutesToTime(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** `HH:mm` (or `HH:mm:ss`, whose seconds are dropped) as minutes since midnight, or `null`. */
export function timeToMinutes(value: string | null | undefined): number | null {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value ?? '');
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/**
 * Read a time the way people type it: `8`, `830`, `0830`, `8:30`, `8.30`, `8:30 pm`, `8p`.
 * Without AM or PM it is read as a 24-hour time. Returns `HH:mm`, or `null` when it isn't a time.
 */
export function parseTime(text: string): string | null {
  const match = /^(\d{1,2})(?:[:.\s]?(\d{2}))?(?:[:.]\d{2})?\s*(?:([ap])\.?(?:m\.?)?)?$/i.exec(
    text.trim(),
  );
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const half = match[3]?.toLowerCase();
  if (half) {
    if (hours < 1 || hours > 12) return null;
    hours = (hours % 12) + (half === 'p' ? 12 : 0);
  }
  return hours < 24 && minutes < 60 ? minutesToTime(hours * 60 + minutes) : null;
}

/** Whether a display format uses a 12-hour clock (`hh:mm a`). */
export function isHour12(format: string): boolean {
  return /[ha]/.test(format.replace(/'[^']*'/g, ''));
}

/** Format an `HH:mm` value with the library's display tokens. Returns `''` when empty or invalid. */
export function formatTime(value: string | null | undefined, format: string): string {
  const minutes = timeToMinutes(value);
  if (minutes === null) return '';
  return formatDate(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60), format);
}

/** Whether a time (in minutes since midnight) is on the step and between `min` and `max`. */
export function isTimeAllowed(minutes: number, limits: TimeLimits): boolean {
  const step = Math.max(1, Math.floor(limits.step ?? 1));
  return (
    (minutes % 60) % step === 0 &&
    minutes >= (timeToMinutes(limits.min) ?? 0) &&
    minutes <= (timeToMinutes(limits.max) ?? 24 * 60 - 1)
  );
}

/** The allowed time closest to `value`; `value` itself when the limits allow no time at all. */
export function nearestTime(value: string, limits: TimeLimits): string {
  const target = timeToMinutes(value);
  if (target === null) return value;

  let best: number | null = null;
  for (let candidate = 0; candidate < 24 * 60; candidate++) {
    if (!isTimeAllowed(candidate, limits)) continue;
    if (best === null || Math.abs(candidate - target) < Math.abs(best - target)) best = candidate;
  }
  return best === null ? value : minutesToTime(best);
}
