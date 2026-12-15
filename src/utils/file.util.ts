/**
 * Whether a file matches an `accept` list like the file input's: extensions (`.pdf`), MIME
 * types (`application/pdf`) and wildcards (`image/*`), separated by commas. An empty list
 * accepts everything.
 */
export function matchesAccept(file: { name: string; type?: string }, accept?: string): boolean {
  const patterns = (accept ?? '')
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (!patterns.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type ?? '').toLowerCase();
  return patterns.some((pattern) => {
    if (pattern.startsWith('.')) return name.endsWith(pattern);
    if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1));
    return type === pattern;
  });
}

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** A byte count for people: `512 B`, `1.5 MB` (1 KB = 1024 bytes). */
export function formatFileSize(bytes: number): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const rounded = unit === 0 || value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} ${UNITS[unit]}`;
}
