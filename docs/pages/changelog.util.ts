/**
 * Turns CHANGELOG.md into data for the Changelog page, so the page always matches the file.
 *
 * Only the subset of Markdown the changelog uses is supported: `## [version] - date` (or
 * `## Unreleased`) release headings, `### Group` headings, `- ` list items, and inline
 * `**bold**`, `` `code` `` and `[text](https://...)` or `[text](/path)` links.
 */

/** A piece of formatted text: plain text, or an element around more of them. */
export type InlineNode =
  string | { tag: 'strong' | 'code' | 'a'; href?: string; children: InlineNode[] };

export interface ChangelogGroup {
  label: string;
  items: InlineNode[][];
}

export interface ChangelogRelease {
  version: string;
  date?: string;
  groups: ChangelogGroup[];
}

/**
 * Parse inline Markdown (bold, code, links) into nodes for `InlineMarkdown`; everything else stays
 * text. Links must be absolute (`https://...`) or site paths (`/...`).
 */
export function parseInline(text: string): InlineNode[] {
  // Code spans are set aside first so their content is never formatted, and so bold text
  // can wrap around them.
  const codes: string[] = [];
  const withTokens = text.replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });

  const parse = (part: string): InlineNode[] => {
    const nodes: InlineNode[] = [];
    let end = 0;
    const pattern =
      /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)|\u0000(\d+)\u0000/g;
    for (const match of part.matchAll(pattern)) {
      const [all, bold, linkText, href, code] = match;
      if (match.index > end) nodes.push(part.slice(end, match.index));
      if (bold !== undefined) nodes.push({ tag: 'strong', children: parse(bold) });
      else if (linkText !== undefined) nodes.push({ tag: 'a', href, children: parse(linkText) });
      else nodes.push({ tag: 'code', children: [codes[Number(code)] ?? ''] });
      end = match.index + all.length;
    }
    if (end < part.length) nodes.push(part.slice(end));
    return nodes;
  };
  return parse(withTokens);
}

/** Parse the changelog into releases, newest first (the file's order). */
export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let release: ChangelogRelease | undefined;
  // The current group's items as Markdown: a wrapped line is added before they are parsed.
  let lines: string[] = [];
  let group: ChangelogGroup | undefined;

  const closeGroup = () => {
    if (group) group.items = lines.map(parseInline);
    group = undefined;
    lines = [];
  };

  for (const line of markdown.split(/\r?\n/)) {
    const releaseHeading = /^## (.+)$/.exec(line);
    if (releaseHeading) {
      const title = releaseHeading[1]!.trim();
      const match = /^\[?([^\]\s]+)\]?(?:\s+-\s+(.+))?$/.exec(title);
      release = { version: match?.[1] ?? title, date: match?.[2], groups: [] };
      closeGroup();
      releases.push(release);
      continue;
    }

    const groupHeading = /^### (.+)$/.exec(line);
    if (groupHeading && release) {
      closeGroup();
      group = { label: groupHeading[1]!.trim(), items: [] };
      release.groups.push(group);
      continue;
    }

    const item = /^[-*] (.+)$/.exec(line);
    if (item && group) {
      lines.push(item[1]!);
      continue;
    }

    // An indented line continues the previous list item.
    if (/^\s+\S/.test(line) && group && lines.length > 0) {
      lines[lines.length - 1] += ` ${line.trim()}`;
    }
  }

  closeGroup();
  return releases;
}
