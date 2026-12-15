/** Number of initials colors `JtAvatar` picks from (`.jt-avatar--hue-0` to `-7`). */
export const AVATAR_HUES = 8;

/**
 * Initials for a name: the first letter of the first and last words (`'Ada Lovelace'` -> `'AL'`),
 * or of the only word (`'Ada'` -> `'A'`). Brackets and punctuation are skipped, and letters
 * outside the basic plane (emoji, some scripts) are kept whole.
 */
export function getInitials(name: string | undefined | null): string {
  const words = (name ?? '')
    .replace(/[()[\]{}"'.,]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : '';
  return (first + last).toLocaleUpperCase();
}

/** A stable color index for a name, so the same person always gets the same color. */
export function getAvatarHue(name: string | undefined | null): number {
  const key = (name ?? '').trim().toLocaleLowerCase();
  // djb2: cheap and spreads short strings well enough for eight buckets.
  let hash = 5381;
  for (let i = 0; i < key.length; i++) hash = ((hash << 5) + hash + key.charCodeAt(i)) | 0;
  return Math.abs(hash) % AVATAR_HUES;
}
