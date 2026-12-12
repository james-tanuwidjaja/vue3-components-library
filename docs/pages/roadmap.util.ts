/**
 * Turns ROADMAP.md into data for the Roadmap page, so the page always matches the file.
 *
 * Only the subset of Markdown the roadmap uses is supported: the `# Title` line (skipped, the
 * page has its own), paragraphs, `## Section` headings and `- ` list items, with the inline
 * formatting `inlineMarkdown()` handles. Relative links such as `CHANGELOG.md` go through
 * `resolveLink` first.
 */

import { inlineMarkdown } from './changelog.util';

export interface RoadmapSection {
  title: string;
  /** Paragraphs under the heading, as HTML. */
  intro: string[];
  /** List items as HTML. */
  items: string[];
}

export interface Roadmap {
  /** Paragraphs before the first section, as HTML. */
  intro: string[];
  sections: RoadmapSection[];
}

/** Rewrites a relative link target; return it unchanged to keep it. */
export type RoadmapLinkResolver = (href: string) => string;

function render(text: string, resolveLink: RoadmapLinkResolver): string {
  const resolved = text.replace(
    /\]\(((?!https?:\/\/|\/)[^)\s]+)\)/g,
    (_, href: string) => `](${resolveLink(href)})`,
  );
  return inlineMarkdown(resolved);
}

/** Parse the roadmap into its intro and sections, in the file's order. */
export function parseRoadmap(markdown: string, resolveLink: RoadmapLinkResolver): Roadmap {
  const roadmap: Roadmap = { intro: [], sections: [] };
  let section: RoadmapSection | undefined;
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
      roadmap.sections.push(section);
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

    const paragraphs = section ? section.intro : roadmap.intro;
    paragraphs.push(line.trim());
    open = paragraphs;
  }

  const html = (lines: string[]) => lines.map((text) => render(text, resolveLink));
  return {
    intro: html(roadmap.intro),
    sections: roadmap.sections.map((entry) => ({
      title: entry.title,
      intro: html(entry.intro),
      items: html(entry.items),
    })),
  };
}
