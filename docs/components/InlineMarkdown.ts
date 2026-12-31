import { h, type FunctionalComponent, type VNodeArrayChildren } from 'vue';

import type { InlineNode } from '../pages/changelog.util';

const render = (nodes: InlineNode[]): VNodeArrayChildren =>
  nodes.map((node) =>
    typeof node === 'string' ? node : h(node.tag, { href: node.href }, render(node.children)),
  );

/** Shows the output of `parseInline()` as elements, so its text can never become HTML. */
const InlineMarkdown: FunctionalComponent<{ nodes: InlineNode[] }> = (props) => render(props.nodes);
InlineMarkdown.props = ['nodes'];

export default InlineMarkdown;
