import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';

import JtTooltip from '@/components/JtTooltip/JtTooltip.vue';

describe('JtTooltip', () => {
  let wrapper: VueWrapper | undefined;

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
  });

  function mountTooltip() {
    wrapper = mount(JtTooltip, {
      props: { text: 'Copy link' },
      slots: { default: '<button type="button">Copy</button>' },
      attachTo: document.body,
    });
    return wrapper;
  }

  const content = () => document.body.querySelector('.jt-tooltip__content');

  it('shows on mouse hover and hides when the pointer leaves', async () => {
    const reference = mountTooltip().find('.jt-tooltip__reference');

    await reference.trigger('pointerenter', { pointerType: 'mouse' });
    expect(content()?.textContent).toBe('Copy link');

    await reference.trigger('pointerleave', { pointerType: 'mouse' });
    expect(content()).toBeNull();
  });

  it('does not open on a tap, which never sends a matching leave', async () => {
    const reference = mountTooltip().find('.jt-tooltip__reference');

    await reference.trigger('pointerenter', { pointerType: 'touch' });
    expect(content()).toBeNull();
  });

  it('shows while the trigger has focus', async () => {
    const reference = mountTooltip().find('.jt-tooltip__reference');

    await reference.trigger('focusin');
    expect(content()).not.toBeNull();

    await reference.trigger('focusout');
    expect(content()).toBeNull();
  });
});
