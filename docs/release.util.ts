import { version } from '../package.json';

/**
 * The released version the docs describe. It comes from package.json, which only changes in a
 * release pull request (`npm version`), so everything below switches over in that same PR.
 */
export const DOCS_VERSION: string = version;

/**
 * `unreleased`: newer than the published version (on main, not on npm yet).
 * `new`: shipped in the current minor version, e.g. since 0.12.0 while on 0.12.x.
 * `null`: older; nothing to show.
 */
export type ReleaseStatus = 'unreleased' | 'new' | null;

function parse(v: string): [number, number, number] {
  const [major = 0, minor = 0, patch = 0] = v.split('.').map((part) => parseInt(part, 10) || 0);
  return [major, minor, patch];
}

function compare(a: string, b: string): number {
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i]! - pb[i]!;
  return 0;
}

/** Where a feature added in `since` stands against `current` (the published version). */
export function releaseStatus(since: string | undefined, current = DOCS_VERSION): ReleaseStatus {
  if (!since) return null;
  if (compare(since, current) > 0) return 'unreleased';
  const [sMajor, sMinor] = parse(since);
  const [cMajor, cMinor] = parse(current);
  return sMajor === cMajor && sMinor === cMinor ? 'new' : null;
}

/** The short "since" label for a feature's version, e.g. "New in 0.12". */
export function minorLabel(since: string): string {
  const [major, minor] = parse(since);
  return `${major}.${minor}`;
}
