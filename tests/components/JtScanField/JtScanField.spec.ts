import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';

import JtScanField from '@/components/JtScanField/JtScanField.vue';
import { createJt } from '@/plugin';

let wrapper: VueWrapper | undefined;
afterEach(() => {
  wrapper?.unmount();
  vi.restoreAllMocks();
});

async function scan(w: VueWrapper, code: string) {
  const input = w.find('input');
  await input.setValue(code);
  await input.trigger('keydown', { key: 'Enter' });
}

describe('JtScanField', () => {
  it('emits the trimmed code on Enter and clears the field', async () => {
    wrapper = mount(JtScanField, { props: { label: 'Barcode' } });
    await scan(wrapper, '  8991234567890 ');
    expect(wrapper.emitted('scan')).toEqual([['8991234567890']]);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');
    expect(wrapper.find('label').text()).toBe('Barcode');
  });

  it("stops Enter from submitting the form it's in", async () => {
    wrapper = mount(JtScanField);
    const input = wrapper.find('input');
    await input.setValue('A1');
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true });
    input.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores the same code within repeat-delay and emits duplicate', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(1000);
    wrapper = mount(JtScanField);
    await scan(wrapper, 'A1');
    now.mockReturnValue(1500);
    await scan(wrapper, 'A1');
    expect(wrapper.emitted('scan')).toEqual([['A1']]);
    expect(wrapper.emitted('duplicate')).toEqual([['A1']]);
    // A different code goes through at once, and the same one after the delay.
    await scan(wrapper, 'B2');
    now.mockReturnValue(3000);
    await scan(wrapper, 'B2');
    expect(wrapper.emitted('scan')).toEqual([['A1'], ['B2'], ['B2']]);
  });

  it('repeat-delay 0 lets every scan through', async () => {
    wrapper = mount(JtScanField, { props: { repeatDelay: 0 } });
    await scan(wrapper, 'A1');
    await scan(wrapper, 'A1');
    expect(wrapper.emitted('scan')).toEqual([['A1'], ['A1']]);
  });

  it('takes repeat-delay from createJt defaults', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(1000);
    wrapper = mount(JtScanField, {
      global: { plugins: [createJt({ defaults: { JtScanField: { repeatDelay: 5000 } } })] },
    });
    await scan(wrapper, 'A1');
    now.mockReturnValue(4000);
    await scan(wrapper, 'A1');
    expect(wrapper.emitted('duplicate')).toEqual([['A1']]);
  });

  it('ignores codes shorter than min-length', async () => {
    wrapper = mount(JtScanField, { props: { minLength: 4 } });
    await scan(wrapper, 'ABC');
    await scan(wrapper, '   ');
    expect(wrapper.emitted('scan')).toBeUndefined();
    await scan(wrapper, 'ABCD');
    expect(wrapper.emitted('scan')).toEqual([['ABCD']]);
  });

  it('reset() forgets the last code', async () => {
    wrapper = mount(JtScanField);
    await scan(wrapper, 'A1');
    (wrapper.vm as unknown as { reset: () => void }).reset();
    await scan(wrapper, 'A1');
    expect(wrapper.emitted('scan')).toEqual([['A1'], ['A1']]);
  });

  it('autofocus focuses the field on mount', () => {
    wrapper = mount(JtScanField, { props: { autofocus: true }, attachTo: document.body });
    expect(document.activeElement).toBe(wrapper.find('input').element);
  });

  it('shows an error message and the disabled state', () => {
    wrapper = mount(JtScanField, { props: { errorMessages: 'Unknown product', disabled: true } });
    expect(wrapper.find('.jt-field__message--error').text()).toBe('Unknown product');
    expect(wrapper.find('.jt-field__control').classes()).toContain('jt-field__control--error');
    expect(wrapper.find('input').attributes('disabled')).toBeDefined();
  });
});
