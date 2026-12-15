import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';

import JtToast from '@/components/JtToast/JtToast.vue';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('JtToast', () => {
  it('renders the title and message', () => {
    const wrapper = mount(JtToast, { props: { title: 'Saved', message: 'Order #12 was saved.' } });
    expect(wrapper.find('.jt-toast__title').text()).toBe('Saved');
    expect(wrapper.find('.jt-toast__message').text()).toBe('Order #12 was saved.');
  });

  it('shows the icon and the alert role for danger', () => {
    const wrapper = mount(JtToast, { props: { message: 'Failed', color: 'danger' } });
    expect(wrapper.classes()).toContain('jt-toast--danger');
    expect(wrapper.attributes('role')).toBe('alert');
    expect(wrapper.find('.jt-status-icon').exists()).toBe(true);
  });

  it('uses the status role and no icon for a neutral toast', () => {
    const wrapper = mount(JtToast, { props: { message: 'Draft saved' } });
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.find('.jt-status-icon').exists()).toBe(false);
  });

  it('hides the icon with icon: false and shows a spinner while loading', async () => {
    const wrapper = mount(JtToast, { props: { message: 'Saved', color: 'success', icon: false } });
    expect(wrapper.find('.jt-status-icon').exists()).toBe(false);

    await wrapper.setProps({ loading: true });
    expect(wrapper.find('.jt-spinner').exists()).toBe(true);
  });

  it('emits close with the reason of the clicked button', async () => {
    const wrapper = mount(JtToast, { props: { message: 'Deleted', action: 'Undo' } });

    await wrapper.find('.jt-toast__action').trigger('click');
    await wrapper.find('.jt-toast__close').trigger('click');

    expect(wrapper.emitted('close')).toEqual([['action'], ['close']]);
  });

  it('hides the close button when closable is false', () => {
    const wrapper = mount(JtToast, { props: { message: 'Hi', closable: false } });
    expect(wrapper.find('.jt-toast__close').exists()).toBe(false);
  });

  it('emits close with timeout after its duration', () => {
    const wrapper = mount(JtToast, { props: { message: 'Saved', duration: 3000 } });

    vi.advanceTimersByTime(2999);
    expect(wrapper.emitted('close')).toBeUndefined();

    vi.advanceTimersByTime(1);
    expect(wrapper.emitted('close')).toEqual([['timeout']]);
  });

  it('never times out with duration 0', () => {
    const wrapper = mount(JtToast, { props: { message: 'Stays', duration: 0 } });
    vi.advanceTimersByTime(60_000);
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('pauses while hovered and resumes with the time left', async () => {
    const wrapper = mount(JtToast, { props: { message: 'Saved', duration: 3000 } });

    vi.advanceTimersByTime(1000);
    await wrapper.trigger('pointerenter', { pointerType: 'mouse' });
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted('close')).toBeUndefined();

    await wrapper.trigger('pointerleave', { pointerType: 'mouse' });
    vi.advanceTimersByTime(1999);
    expect(wrapper.emitted('close')).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted('close')).toEqual([['timeout']]);
  });

  it('keeps counting down after a tap on the toast', async () => {
    const wrapper = mount(JtToast, { props: { message: 'Saved', duration: 3000 } });

    await wrapper.trigger('pointerenter', { pointerType: 'touch' });
    vi.advanceTimersByTime(3000);
    expect(wrapper.emitted('close')).toEqual([['timeout']]);
  });

  it('pauses while focus is inside', async () => {
    const wrapper = mount(JtToast, {
      props: { message: 'Saved', duration: 3000 },
      attachTo: document.body,
    });

    await wrapper.trigger('focusin');
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted('close')).toBeUndefined();

    await wrapper.trigger('focusout', { relatedTarget: null });
    vi.advanceTimersByTime(3000);
    expect(wrapper.emitted('close')).toEqual([['timeout']]);
    wrapper.unmount();
  });

  it('starts the timer again when the message changes', async () => {
    const wrapper = mount(JtToast, { props: { message: 'Saving\u2026', duration: 3000 } });

    vi.advanceTimersByTime(2500);
    await wrapper.setProps({ message: 'Saved' });
    vi.advanceTimersByTime(2500);
    expect(wrapper.emitted('close')).toBeUndefined();

    vi.advanceTimersByTime(500);
    expect(wrapper.emitted('close')).toEqual([['timeout']]);
  });
});
