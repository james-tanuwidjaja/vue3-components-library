import { describe, it, expect, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtDialogProvider from '@/components/JtDialogProvider/JtDialogProvider.vue';
import { confirm, dialogStack } from '@/composables';

function $(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector);
}

function setup() {
  return mount(JtDialogProvider, { attachTo: document.body });
}

afterEach(() => {
  dialogStack.splice(0, dialogStack.length);
  document.body.innerHTML = '';
});

describe('confirm', () => {
  it('resolves true on confirm', async () => {
    const wrapper = setup();

    const result = confirm('Discard your changes?', { title: 'Discard?', confirmText: 'Discard' });
    await nextTick();
    expect($('.jt-confirm__title')?.textContent?.trim()).toBe('Discard?');
    expect($('.jt-confirm__message')?.textContent).toBe('Discard your changes?');
    expect($('.jt-confirm__confirm')?.textContent?.trim()).toBe('Discard');

    $('.jt-confirm__confirm')?.click();
    await expect(result).resolves.toBe(true);
    wrapper.unmount();
  });

  it('resolves false on cancel, the close button and the backdrop', async () => {
    const wrapper = setup();

    const cancelled = confirm('Sure?');
    await nextTick();
    $('.jt-confirm__cancel')?.click();
    await expect(cancelled).resolves.toBe(false);

    const closed = confirm('Sure?');
    await nextTick();
    $('.jt-dialog__close')?.click();
    await expect(closed).resolves.toBe(false);

    const backdrop = confirm('Sure?');
    await nextTick();
    $('.jt-dialog__overlay')?.click();
    await expect(backdrop).resolves.toBe(false);
    wrapper.unmount();
  });

  it('uses the alertdialog role and the default texts', async () => {
    const wrapper = setup();

    confirm('Sure?');
    await nextTick();
    expect($('.jt-dialog')?.getAttribute('role')).toBe('alertdialog');
    expect($('.jt-confirm__title')?.textContent?.trim()).toBe('Are you sure?');
    expect($('.jt-confirm__cancel')?.textContent?.trim()).toBe('Cancel');
    expect($('.jt-confirm__confirm')?.textContent?.trim()).toBe('Confirm');
    expect($('.jt-confirm .jt-status-icon')).toBeNull();
    wrapper.unmount();
  });

  it('confirm.danger uses the danger color, Delete and focuses Cancel', async () => {
    const wrapper = setup();

    confirm.danger('Delete this order?');
    await flushPromises();
    expect($('.jt-confirm--danger')).not.toBeNull();
    expect($('.jt-confirm .jt-status-icon')).not.toBeNull();
    expect($('.jt-confirm__confirm')?.textContent?.trim()).toBe('Delete');
    expect($('.jt-confirm__confirm')?.classList).toContain('jt-btn--danger');
    expect(document.activeElement).toBe($('.jt-confirm__cancel'));
    wrapper.unmount();
  });

  it('hides the icon with icon: false', async () => {
    const wrapper = setup();

    confirm.danger('Delete?', { icon: false });
    await nextTick();
    expect($('.jt-confirm .jt-status-icon')).toBeNull();
    wrapper.unmount();
  });

  it('waits for onConfirm and blocks closing meanwhile', async () => {
    const wrapper = setup();

    let finish!: () => void;
    const result = confirm('Delete?', {
      onConfirm: () => new Promise<void>((done) => (finish = done)),
    });
    await nextTick();

    $('.jt-confirm__confirm')?.click();
    await nextTick();
    expect($('.jt-confirm__confirm')?.querySelector('.jt-spinner')).not.toBeNull();
    expect(($('.jt-confirm__cancel') as HTMLButtonElement).disabled).toBe(true);

    $('.jt-dialog__overlay')?.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(dialogStack).toHaveLength(1);

    finish();
    await expect(result).resolves.toBe(true);
    wrapper.unmount();
  });

  it('stays open and shows the error when onConfirm throws', async () => {
    const wrapper = setup();

    let attempts = 0;
    const result = confirm('Delete?', {
      onConfirm: async () => {
        attempts += 1;
        if (attempts === 1) throw new Error('The server is busy.');
      },
    });
    await nextTick();

    $('.jt-confirm__confirm')?.click();
    await flushPromises();
    expect($('.jt-confirm__error')?.textContent).toBe('The server is busy.');
    expect(dialogStack).toHaveLength(1);
    expect(dialogStack[0].options.persistent).toBe(false);

    $('.jt-confirm__confirm')?.click();
    await expect(result).resolves.toBe(true);
    expect(attempts).toBe(2);
    wrapper.unmount();
  });

  it('requireText enables confirm only after the text is typed', async () => {
    const wrapper = setup();

    const result = confirm.danger('Delete the project?', { requireText: 'acme-shop' });
    await flushPromises();

    const input = $('.jt-confirm__require input') as HTMLInputElement;
    const button = $('.jt-confirm__confirm') as HTMLButtonElement;
    expect(document.activeElement).toBe(input);
    expect(button.disabled).toBe(true);

    input.value = 'acme';
    input.dispatchEvent(new Event('input'));
    await nextTick();
    expect(button.disabled).toBe(true);

    input.value = 'acme-shop';
    input.dispatchEvent(new Event('input'));
    await nextTick();
    expect(button.disabled).toBe(false);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await expect(result).resolves.toBe(true);
    wrapper.unmount();
  });
});
