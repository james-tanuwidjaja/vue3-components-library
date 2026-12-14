import { describe, it, expect, afterEach } from 'vitest';

import { getFocusableElements, trapTabKey } from '@/utils/focus.util';

afterEach(() => {
  document.body.innerHTML = '';
});

function setup(html: string): HTMLElement {
  const root = document.createElement('div');
  root.tabIndex = -1;
  root.innerHTML = html;
  document.body.append(root);
  return root;
}

const tab = (shiftKey = false) =>
  new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true });

describe('getFocusableElements', () => {
  it('finds what Tab reaches and skips disabled, hidden and tabindex -1 elements', () => {
    const root = setup(`
      <button id="a">a</button>
      <button disabled>no</button>
      <input type="hidden" />
      <a href="#" id="b">b</a>
      <span tabindex="-1">no</span>
      <span tabindex="0" id="c">c</span>
      <button hidden>no</button>
      <button style="display: none">no</button>
      <div inert><button>no</button></div>
      <textarea id="d"></textarea>
    `);
    expect(getFocusableElements(root).map((element) => element.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('trapTabKey', () => {
  it('wraps Tab from the last element to the first, and Shift+Tab back', () => {
    const root = setup('<button id="a">a</button><button id="b">b</button>');
    document.getElementById('b')!.focus();
    const forward = tab();
    expect(trapTabKey(forward, root)).toBe(true);
    expect(forward.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('a');

    expect(trapTabKey(tab(true), root)).toBe(true);
    expect(document.activeElement?.id).toBe('b');
  });

  it('lets Tab move normally between the edges', () => {
    const root = setup('<button id="a">a</button><button id="b">b</button>');
    document.getElementById('a')!.focus();
    const event = tab();
    expect(trapTabKey(event, root)).toBe(false);
    expect(event.defaultPrevented).toBe(false);
  });

  it('brings focus back in from outside, and holds it on the root when nothing can focus', () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const root = setup('<button id="a">a</button>');
    outside.focus();
    trapTabKey(tab(), root);
    expect(document.activeElement?.id).toBe('a');

    const empty = setup('<p>text</p>');
    trapTabKey(tab(), empty);
    expect(document.activeElement).toBe(empty);
  });

  it('ignores other keys', () => {
    const root = setup('<button>a</button>');
    expect(trapTabKey(new KeyboardEvent('keydown', { key: 'Enter' }), root)).toBe(false);
  });
});
