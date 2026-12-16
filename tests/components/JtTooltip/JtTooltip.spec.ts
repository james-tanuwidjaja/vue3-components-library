import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';

import { defineComponent, h, nextTick } from 'vue';

import JtDialogProvider from '@/components/JtDialogProvider/JtDialogProvider.vue';
import JtTooltip from '@/components/JtTooltip/JtTooltip.vue';
import { dialogStack, openDialog } from '@/composables';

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

  it('shows above the dialog it is in, and outside one keeps the stylesheet z-index', async () => {
    const provider = mount(JtDialogProvider, { attachTo: document.body });
    const InDialog = defineComponent({
      render: () =>
        h(JtTooltip, { text: 'In a dialog' }, () => h('button', { class: 'in-dialog' }, 'Go')),
    });
    void openDialog(InDialog);
    await nextTick();
    document
      .querySelector('.in-dialog')!
      .dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await nextTick();
    const overlay = document.querySelector<HTMLElement>('.jt-dialog__overlay')!;
    const tip = document.querySelector<HTMLElement>('.jt-tooltip__content')!;
    expect(Number(tip.style.zIndex)).toBe(Number(overlay.style.zIndex) + 2);

    dialogStack.splice(0, dialogStack.length);
    provider.unmount();

    await mountTooltip().find('.jt-tooltip__reference').trigger('focusin');
    expect(content()).not.toBeNull();
    expect((content() as HTMLElement).style.zIndex).toBe('');
  });
});
