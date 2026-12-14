import type { JtStatusColorName } from './feedback.type';

/** Size of a `JtAvatar`: a name, or a pixel size such as `48`. */
export type JtAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;

/** Shape of a `JtAvatar`: round (`circle`) or with rounded corners (`rounded`). */
export type JtAvatarShape = 'circle' | 'rounded';

/**
 * Background of a `JtAvatar`'s initials: a built-in color name or any CSS color. Without one,
 * the color is picked from the name, so the same person always gets the same color.
 */
// `string & {}` keeps editor suggestions for the names while allowing any string.
export type JtAvatarColor = JtStatusColorName | (string & {});

/** One person in a `JtAvatarGroup`. */
export interface JtAvatarItem {
  /** Name, used for the initials, the color and the tooltip text. */
  name?: string;
  /** Picture URL. Falls back to the initials when missing or when it fails to load. */
  src?: string;
  /** Initials color; picked from the name by default. */
  color?: JtAvatarColor;
  /** Key for the list; the index is used when left out. */
  key?: string | number;
}
