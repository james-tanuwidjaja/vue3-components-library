import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtToastProvider from '@/components/JtToastProvider/JtToastProvider.vue';
import { clearToasts, notify, toastStack } from '@/composables';
import { createJt } from '@/plugin';

function messages(position: string): string[] {
  return Array.from(
    document.querySelectorAll(`.jt-toast-region--${position} .jt-toast__message`),
    (el) => el.textContent?.trim() ?? '',
  );
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  clearToasts();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('JtToastProvider / notify', () => {
  it('shows a toast at the provider position and resolves with timeout', async () => {
    const wrapper = mount(JtToastProvider, { props: { duration: 2000 }, attachTo: document.body });

    const handle = notify.success('Saved');
    await nextTick();
    expect(messages('top-right')).toEqual(['Saved']);
    expect(document.querySelector('.jt-toast--success')).not.toBeNull();

    vi.advanceTimersByTime(2000);
    await expect(handle).resolves.toEqual({ reason: 'timeout' });
    await nextTick();
    expect(toastStack).toHaveLength(0);
    wrapper.unmount();
  });

  it('lets one toast choose its own position', async () => {
    const wrapper = mount(JtToastProvider, {
      props: { position: 'bottom-center' },
      attachTo: document.body,
    });

    notify('Default place');
    notify('Own place', { position: 'top-left' });
    await nextTick();

    expect(messages('bottom-center')).toEqual(['Default place']);
    expect(messages('top-left')).toEqual(['Own place']);
    wrapper.unmount();
  });

  it('takes its defaults from createJt()', async () => {
    const wrapper = mount(JtToastProvider, {
      attachTo: document.body,
      global: {
        plugins: [createJt({ defaults: { JtToastProvider: { position: 'bottom-left' } } })],
      },
    });

    notify('Hello');
    await nextTick();
    expect(messages('bottom-left')).toEqual(['Hello']);
    wrapper.unmount();
  });

  it('shows the newest toast first at the top and last at the bottom', async () => {
    const wrapper = mount(JtToastProvider, { attachTo: document.body });

    notify('one');
    notify('two');
    notify('three', { position: 'bottom-right' });
    notify('four', { position: 'bottom-right' });
    await nextTick();

    expect(messages('top-right')).toEqual(['two', 'one']);
    expect(messages('bottom-right')).toEqual(['three', 'four']);
    wrapper.unmount();
  });

  it('closes the oldest toast over max with reason dismiss', async () => {
    const wrapper = mount(JtToastProvider, { props: { max: 2 }, attachTo: document.body });

    const first = notify('one');
    notify('two');
    notify('three');
    await nextTick();

    await expect(first).resolves.toEqual({ reason: 'dismiss' });
    await nextTick();
    expect(messages('top-right')).toEqual(['three', 'two']);
    wrapper.unmount();
  });

  it('resolves with action or close from the buttons', async () => {
    const wrapper = mount(JtToastProvider, { attachTo: document.body });

    const undo = notify('Deleted', { action: 'Undo' });
    await nextTick();
    (document.querySelector('.jt-toast__action') as HTMLElement).click();
    await expect(undo).resolves.toEqual({ reason: 'action' });

    const closed = notify('Hello');
    await nextTick();
    (document.querySelector('.jt-toast__close') as HTMLElement).click();
    await expect(closed).resolves.toEqual({ reason: 'close' });
    wrapper.unmount();
  });

  it('closes and updates a toast through its handle', async () => {
    const wrapper = mount(JtToastProvider, { attachTo: document.body });

    const handle = notify('Saving\u2026', { duration: 0 });
    expect(handle.id).toBeTypeOf('number');
    await nextTick();

    handle.update({ message: 'Saved', color: 'success', duration: 1000 });
    await nextTick();
    expect(messages('top-right')).toEqual(['Saved']);
    expect(document.querySelector('.jt-toast--success')).not.toBeNull();

    vi.advanceTimersByTime(1000);
    await expect(handle).resolves.toEqual({ reason: 'timeout' });

    const other = notify('Bye', { duration: 0 });
    other.close();
    await expect(other).resolves.toEqual({ reason: 'dismiss' });
    wrapper.unmount();
  });

  it('maps the shorthands to colors', () => {
    notify.success('a');
    notify.info('b');
    notify.warning('c');
    notify.error('d');
    expect(toastStack.map((entry) => entry.options.color)).toEqual([
      'success',
      'info',
      'warning',
      'danger',
    ]);
  });

  it('notify.promise turns the loading toast into success', async () => {
    const wrapper = mount(JtToastProvider, { attachTo: document.body });

    let finish!: (value: number) => void;
    const result = notify.promise(new Promise<number>((done) => (finish = done)), {
      loading: 'Saving\u2026',
      success: (count) => `Saved ${count} rows`,
      error: 'Failed',
    });
    await nextTick();
    expect(document.querySelector('.jt-toast .jt-spinner')).not.toBeNull();

    finish(3);
    await expect(result).resolves.toBe(3);
    await nextTick();
    expect(messages('top-right')).toEqual(['Saved 3 rows']);
    expect(document.querySelector('.jt-toast--success')).not.toBeNull();
    expect(document.querySelector('.jt-toast .jt-spinner')).toBeNull();
    wrapper.unmount();
  });

  it('notify.promise shows the error and rejects like the original promise', async () => {
    const wrapper = mount(JtToastProvider, { attachTo: document.body });

    const failure = new Error('offline');
    const result = notify.promise(() => Promise.reject(failure), {
      loading: 'Saving\u2026',
      success: 'Saved',
      error: (reason) => `Couldn't save: ${(reason as Error).message}`,
    });

    await expect(result).rejects.toBe(failure);
    await nextTick();
    expect(messages('top-right')).toEqual(["Couldn't save: offline"]);
    expect(document.querySelector('.jt-toast--danger')).not.toBeNull();
    wrapper.unmount();
  });

  it('clearToasts closes everything', async () => {
    const first = notify('one');
    const second = notify('two');
    clearToasts();
    await expect(Promise.all([first, second])).resolves.toEqual([
      { reason: 'dismiss' },
      { reason: 'dismiss' },
    ]);
    expect(toastStack).toHaveLength(0);
  });
});
