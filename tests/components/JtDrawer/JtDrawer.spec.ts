import { describe, it, expect, afterEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { h, nextTick, ref } from 'vue';

import JtDrawer from '@/components/JtDrawer/JtDrawer.vue';
import { closeDialog, dialogStack, openDialog } from '@/composables';
import { isScrollLocked } from '@/utils';

const wrappers: VueWrapper[] = [];

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
  dialogStack.splice(0);
  document.body.innerHTML = '';
});

/** Mounts a drawer bound with v-model:open, as an app would. */
function mountDrawer(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const open = ref(props.open !== false);
  // A plain component object: the host only renders the drawer.
  const Host = {
    render: () =>
      h(
        JtDrawer,
        {
          title: 'Customer',
          ...props,
          open: open.value,
          'onUpdate:open': (value: boolean) => (open.value = value),
        },
        Object.fromEntries(
          Object.entries(slots).map(([name, html]) => [name, () => h('div', { innerHTML: html })]),
        ),
      ),
  };
  const wrapper = mount(Host, { attachTo: document.body });
  wrappers.push(wrapper);
  return { wrapper, open, drawer: () => wrapper.findComponent(JtDrawer) };
}

const panel = () => document.querySelector<HTMLElement>('.jt-drawer');
const press = (key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
};

describe('JtDrawer', () => {
  it('renders nothing while closed', () => {
    mountDrawer({ open: false });
    expect(panel()).toBeNull();
  });

  it('teleports an open drawer to the body as a labelled modal dialog on the right', async () => {
    mountDrawer({}, { default: 'Body', footer: '<button>Save</button>' });
    await flushPromises();
    const el = panel()!;
    expect(document.querySelector('[data-v-app]')!.contains(el)).toBe(false);
    expect(el.getAttribute('role')).toBe('dialog');
    expect(el.getAttribute('aria-modal')).toBe('true');
    expect(el.classList).toContain('jt-drawer--right');
    const titleId = el.getAttribute('aria-labelledby')!;
    expect(document.getElementById(titleId)?.textContent).toBe('Customer');
    expect(el.querySelector('.jt-drawer__body')?.textContent).toBe('Body');
    expect(el.querySelector('.jt-drawer__footer button')?.textContent).toBe('Save');
    expect(document.querySelector('.jt-drawer__overlay')).not.toBeNull();
  });

  it('takes side and width', async () => {
    mountDrawer({ side: 'left', width: '40rem' });
    await flushPromises();
    expect(panel()!.classList).toContain('jt-drawer--left');
    expect(panel()!.style.width).toBe('40rem');
  });

  it('closes from the \u00d7 button, the backdrop and Esc, saying why', async () => {
    for (const [reason, act] of [
      ['close', () => panel()!.querySelector<HTMLElement>('.jt-drawer__close')!.click()],
      ['backdrop', () => document.querySelector<HTMLElement>('.jt-drawer__overlay')!.click()],
      ['escape', () => press('Escape')],
    ] as const) {
      const { open, drawer, wrapper } = mountDrawer();
      await flushPromises();
      act();
      await flushPromises();
      expect(open.value).toBe(false);
      expect(drawer().emitted('close')).toEqual([[reason]]);
      wrapper.unmount();
      wrappers.splice(0);
    }
  });

  it('persistent ignores the backdrop and Esc but not the \u00d7 button', async () => {
    const { open } = mountDrawer({ persistent: true });
    await flushPromises();
    document.querySelector<HTMLElement>('.jt-drawer__overlay')!.click();
    press('Escape');
    await flushPromises();
    expect(open.value).toBe(true);
    panel()!.querySelector<HTMLElement>('.jt-drawer__close')!.click();
    await flushPromises();
    expect(open.value).toBe(false);
  });

  it('beforeClose can keep it open, also asynchronously, and gets the reason', async () => {
    let allow = false;
    const beforeClose = vi.fn(async () => allow);
    const { open } = mountDrawer({ beforeClose });
    await flushPromises();

    press('Escape');
    await flushPromises();
    expect(beforeClose).toHaveBeenCalledWith('escape');
    expect(open.value).toBe(true);

    allow = true;
    panel()!.querySelector<HTMLElement>('.jt-drawer__close')!.click();
    await flushPromises();
    expect(beforeClose).toHaveBeenLastCalledWith('close');
    expect(open.value).toBe(false);
  });

  it('keeps the drawer open when beforeClose throws, and asks only once at a time', async () => {
    let resolve!: (value: boolean) => void;
    const beforeClose = vi.fn(() => new Promise<boolean>((r) => (resolve = r)));
    const { open } = mountDrawer({ beforeClose });
    await flushPromises();
    press('Escape');
    press('Escape');
    expect(beforeClose).toHaveBeenCalledTimes(1);
    resolve(false);
    await flushPromises();
    expect(open.value).toBe(true);

    beforeClose.mockImplementationOnce(() => Promise.reject(new Error('nope')));
    press('Escape');
    await flushPromises();
    expect(open.value).toBe(true);
  });

  it('close() from the footer slot and the exposed method closes with reason api', async () => {
    const { open, drawer } = mountDrawer();
    await flushPromises();
    await expect(drawer().vm.close()).resolves.toBe(true);
    await flushPromises();
    expect(open.value).toBe(false);
    expect(drawer().emitted('close')).toEqual([['api']]);
  });

  it('does not emit close when the parent closes it', async () => {
    const { open, drawer } = mountDrawer();
    await flushPromises();
    open.value = false;
    await flushPromises();
    expect(panel()).toBeNull();
    expect(drawer().emitted('close')).toBeUndefined();
  });

  it('locks page scroll while a modal drawer is open, and only then', async () => {
    const { open } = mountDrawer();
    await flushPromises();
    expect(isScrollLocked()).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    open.value = false;
    await flushPromises();
    expect(isScrollLocked()).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('non-modal: no overlay, no scroll lock, no aria-modal, page stays usable', async () => {
    mountDrawer({ modal: false });
    await flushPromises();
    expect(document.querySelector('.jt-drawer__overlay')).toBeNull();
    expect(document.querySelector('.jt-drawer-root--modal')).toBeNull();
    expect(panel()!.hasAttribute('aria-modal')).toBe(false);
    expect(isScrollLocked()).toBe(false);
  });

  it('moves focus into the drawer and gives it back on close', async () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    const { open } = mountDrawer(
      {},
      { default: '<input id="first" /><button id="last">x</button>' },
    );
    await flushPromises();
    expect(document.activeElement?.id).toBe('first');

    open.value = false;
    await flushPromises();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps Tab inside a modal drawer', async () => {
    mountDrawer({}, { default: '<input id="first" /><button id="last">x</button>' });
    await flushPromises();
    const close = panel()!.querySelector<HTMLElement>('.jt-drawer__close')!;

    document.getElementById('last')!.focus();
    expect(press('Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(close);

    expect(press('Tab', { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('last');
  });

  it('leaves Esc to a select that used it, and to a dialog opened over the drawer', async () => {
    const { open } = mountDrawer();
    await flushPromises();

    const input = document.createElement('input');
    panel()!.append(input);
    input.addEventListener('keydown', (event) => event.preventDefault());
    input.focus();
    press('Escape');
    await flushPromises();
    expect(open.value).toBe(true);
    input.remove();

    void openDialog({ render: () => h('div') });
    press('Escape');
    await flushPromises();
    expect(open.value).toBe(true);
    closeDialog(dialogStack[0].id);
  });

  it('Esc closes only the newest of two open drawers', async () => {
    const first = mountDrawer({ title: 'First' });
    await flushPromises();
    const second = mountDrawer({ title: 'Second' });
    await flushPromises();
    press('Escape');
    await flushPromises();
    expect(second.open.value).toBe(false);
    expect(first.open.value).toBe(true);
    await nextTick();
    expect(isScrollLocked()).toBe(true);
  });

  it('hides the header when there is no title and no \u00d7 button', async () => {
    mountDrawer({ title: undefined, hideClose: true }, { default: 'Body' });
    await flushPromises();
    expect(panel()!.querySelector('.jt-drawer__header')).toBeNull();
    expect(panel()!.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('cleans up when unmounted while open', async () => {
    const { wrapper } = mountDrawer();
    await flushPromises();
    wrapper.unmount();
    wrappers.splice(0);
    expect(isScrollLocked()).toBe(false);
    expect(panel()).toBeNull();
  });
});
