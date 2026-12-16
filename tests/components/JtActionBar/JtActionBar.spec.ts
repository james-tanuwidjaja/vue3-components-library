import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';

import JtActionBar from '@/components/JtActionBar/JtActionBar.vue';
import JtCard from '@/components/JtCard/JtCard.vue';

describe('JtActionBar', () => {
  it('renders its buttons, sticky and aligned to the end by default', () => {
    const wrapper = mount(JtActionBar, { slots: { default: '<button>Save</button>' } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-action-bar', 'jt-action-bar--sticky', 'jt-action-bar--end']),
    );
    expect(wrapper.find('button').text()).toBe('Save');
  });

  it('can sit in place instead of sticking', () => {
    const wrapper = mount(JtActionBar, { props: { sticky: false } });
    expect(wrapper.classes()).not.toContain('jt-action-bar--sticky');
  });

  it.each(['start', 'between'] as const)('applies align %s', (align) => {
    expect(mount(JtActionBar, { props: { align } }).classes()).toContain(`jt-action-bar--${align}`);
  });

  it('is a labelled group only when it has a label', () => {
    expect(mount(JtActionBar).attributes('role')).toBeUndefined();
    const wrapper = mount(JtActionBar, { props: { label: 'Form actions' } });
    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('Form actions');
  });

  describe('in a padding="none" JtCard', () => {
    const PADDED_BAR = '.jt-card--padding-none > .jt-card__body > .jt-action-bar';
    // Vitest runs from the repository root.
    const css = readFileSync(resolve('src/assets/styles/components.css'), 'utf8');

    it('matches the rule that gives it the card edge padding on the sides', () => {
      const card = mount(JtCard, {
        props: { padding: 'none' },
        slots: { default: () => h(JtActionBar, null, () => 'Save') },
      });
      expect(card.find('.jt-action-bar').element.matches(PADDED_BAR)).toBe(true);
      const rule = css.slice(css.indexOf(`${PADDED_BAR} {`));
      expect(rule.slice(0, rule.indexOf('}'))).toContain('padding-inline: 1rem;');
    });

    it('keeps its own padding in a padded card', () => {
      const card = mount(JtCard, {
        slots: { default: () => h(JtActionBar, null, () => 'Save') },
      });
      expect(card.find('.jt-action-bar').element.matches(PADDED_BAR)).toBe(false);
    });
  });
});
