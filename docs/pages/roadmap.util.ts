/**
 * Turns ROADMAP.md into data for the Roadmap page, so the page always matches the file.
 *
 * Only the subset of Markdown the roadmap uses is supported: the `# Title` line (skipped, the
 * page has its own), paragraphs, `## Section` headings and `- ` list items, with the inline
 * formatting `parseInline()` handles. Relative links such as `CHANGELOG.md` go through
 * `resolveLink` first.
 */

import { parseInline, type InlineNode } from './changelog.util';

export interface RoadmapSection {
  title: string;
  /** Paragraphs under the heading. */
  intro: InlineNode[][];
  items: InlineNode[][];
}

export interface Roadmap {
  /** Paragraphs before the first section. */
  intro: InlineNode[][];
  sections: RoadmapSection[];
}

/** Rewrites a relative link target; return it unchanged to keep it. */
export type RoadmapLinkResolver = (href: string) => string;

function render(text: string, resolveLink: RoadmapLinkResolver): InlineNode[] {
  const resolved = text.replace(
    /\]\(((?!https?:\/\/|\/)[^)\s]+)\)/g,
    (_, href: string) => `](${resolveLink(href)})`,
  );
  return parseInline(resolved);
}

/** Parse the roadmap into its intro and sections, in the file's order. */
export function parseRoadmap(markdown: string, resolveLink: RoadmapLinkResolver): Roadmap {
  // Collected as Markdown first: a wrapped line is added before the text is parsed.
  const intro: string[] = [];
  const sections: { title: string; intro: string[]; items: string[] }[] = [];
  let section: (typeof sections)[number] | undefined;
  // The block the next indented or wrapped line continues.
  let open: string[] | undefined;

  for (const line of markdown.split(/\r?\n/)) {
    if (/^# /.test(line)) {
      open = undefined;
      continue;
    }

    const heading = /^## (.+)$/.exec(line);
    if (heading) {
      section = { title: heading[1]!.trim(), intro: [], items: [] };
      sections.push(section);
      open = undefined;
      continue;
    }

    const item = /^[-*] (.+)$/.exec(line);
    if (item && section) {
      section.items.push(item[1]!);
      open = section.items;
      continue;
    }

    if (!line.trim()) {
      open = undefined;
      continue;
    }

    // A wrapped line continues the item or paragraph above it.
    if (open && open.length > 0) {
      open[open.length - 1] += ` ${line.trim()}`;
      continue;
    }

    const paragraphs = section ? section.intro : intro;
    paragraphs.push(line.trim());
    open = paragraphs;
  }

  const parse = (lines: string[]) => lines.map((text) => render(text, resolveLink));
  return {
    intro: parse(intro),
    sections: sections.map((entry) => ({
      title: entry.title,
      intro: parse(entry.intro),
      items: parse(entry.items),
    })),
  };
}
