/**
 * Turns CHANGELOG.md into data for the Changelog page, so the page always matches the file.
 *
 * Only the subset of Markdown the changelog uses is supported: `## [version] - date` (or
 * `## Unreleased`) release headings, `### Group` headings, `- ` list items, and inline
 * `**bold**`, `` `code` `` and `[text](https://...)` or `[text](/path)` links.
 */

export interface ChangelogGroup {
  label: string;
  /** List items as HTML. */
  items: string[];
}

export interface ChangelogRelease {
  version: string;
  date?: string;
  groups: ChangelogGroup[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render inline Markdown (bold, code, links) to HTML; everything else is escaped. Links must be
 * absolute (`https://...`) or site paths (`/...`).
 */
export function inlineMarkdown(text: string): string {
  // Code spans are set aside first so their content is never formatted, and so bold text
  // can wrap around them.
  const codes: string[] = [];
  const withTokens = text.replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });

  return escapeHtml(withTokens)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\u0000(\d+)\u0000/g, (_, index: string) => {
      return `<code>${escapeHtml(codes[Number(index)] ?? '')}</code>`;
    });
}

/** Parse the changelog into releases, newest first (the file's order). */
export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let release: ChangelogRelease | undefined;
  let group: ChangelogGroup | undefined;

  for (const line of markdown.split(/\r?\n/)) {
    const releaseHeading = /^## (.+)$/.exec(line);
    if (releaseHeading) {
      const title = releaseHeading[1]!.trim();
      const match = /^\[?([^\]\s]+)\]?(?:\s+-\s+(.+))?$/.exec(title);
      release = { version: match?.[1] ?? title, date: match?.[2], groups: [] };
      releases.push(release);
      group = undefined;
      continue;
    }

    const groupHeading = /^### (.+)$/.exec(line);
    if (groupHeading && release) {
      group = { label: groupHeading[1]!.trim(), items: [] };
      release.groups.push(group);
      continue;
    }

    const item = /^[-*] (.+)$/.exec(line);
    if (item && group) {
      group.items.push(item[1]!);
      continue;
    }

    // An indented line continues the previous list item.
    if (/^\s+\S/.test(line) && group && group.items.length > 0) {
      group.items[group.items.length - 1] += ` ${line.trim()}`;
    }
  }

  for (const entry of releases) {
    for (const changeGroup of entry.groups) {
      changeGroup.items = changeGroup.items.map(inlineMarkdown);
    }
  }
  return releases;
}
