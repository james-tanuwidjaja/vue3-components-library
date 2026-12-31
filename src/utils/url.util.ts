/**
 * The URL for an `href`, or `undefined` when clicking it would run a script (`javascript:` and
 * `vbscript:`). Vue binds an `href` as it is, so a URL that came from a user or an API needs this.
 * Control characters and spaces are ignored in the check, as browsers drop them from the scheme.
 */
export function safeHref(url: string | null | undefined): string | undefined {
  if (url == null) return undefined;
  const compact = String(url).replace(/[\u0000-\u0020]+/g, '');
  return /^(?:javascript|vbscript):/i.test(compact) ? undefined : url;
}
