import { describe, it, expect, afterEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtAutocomplete from '@/components/JtAutocomplete/JtAutocomplete.vue';

const people = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Alan Turing' },
  { id: 3, name: 'Grace Hopper' },
];

const base = { itemValue: 'id', itemLabel: 'name' };

const optionLabels = () =>
  [...document.querySelectorAll('.jt-select__option')].map((el) => el.textContent?.trim());

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

async function type(wrapper: ReturnType<typeof mount>, text: string) {
  const input = wrapper.find('input');
  await input.trigger('focus');
  await input.setValue(text);
  await nextTick();
}

describe('JtAutocomplete', () => {
  it('filters local items as you type and emits the picked value', async () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people },
      attachTo: document.body,
    });

    await type(wrapper, 'l');
    expect(optionLabels()).toEqual(['Ada Lovelace', 'Alan Turing']);

    (document.querySelectorAll('.jt-select__option')[1] as HTMLElement).click();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2]);
    await nextTick();
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Alan Turing');
    wrapper.unmount();
  });

  it('emits the whole item with returnObject', async () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people, returnObject: true },
      attachTo: document.body,
    });
    await type(wrapper, 'grace');
    (document.querySelector('.jt-select__option') as HTMLElement).click();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([people[2]]);
    wrapper.unmount();
  });

  it('calls search after the debounce and shows its results', async () => {
    vi.useFakeTimers();
    const search = vi.fn<
      (query: string, context: { signal: AbortSignal }) => Promise<typeof people>
    >(async (query) => people.filter((p) => p.name.toLowerCase().includes(query)));
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, search, debounce: 200 },
      attachTo: document.body,
    });

    await type(wrapper, 'g');
    await wrapper.find('input').setValue('gr');
    expect(search).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(200);
    await flushPromises();
    expect(search).toHaveBeenCalledTimes(1);
    expect(search.mock.calls[0][0]).toBe('gr');
    expect(search.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    expect(optionLabels()).toEqual(['Grace Hopper']);
    wrapper.unmount();
  });

  it('aborts and ignores an out-of-date search', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    const resolvers: ((items: unknown[]) => void)[] = [];
    const search = (_query: string, { signal }: { signal: AbortSignal }) => {
      signals.push(signal);
      return new Promise<unknown[]>((resolve) => resolvers.push(resolve));
    };
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, search, debounce: 0 },
      attachTo: document.body,
    });

    await type(wrapper, 'a');
    await vi.advanceTimersByTimeAsync(0);
    await wrapper.find('input').setValue('al');
    await nextTick();
    await vi.advanceTimersByTimeAsync(0);

    expect(signals[0].aborted).toBe(true);
    resolvers[1]([people[1]]);
    resolvers[0]([people[0]]);
    await flushPromises();
    expect(optionLabels()).toEqual(['Alan Turing']);
    wrapper.unmount();
  });

  it('shows an error with a retry button when search fails', async () => {
    vi.useFakeTimers();
    const search = vi
      .fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce([people[0]]);
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, search, debounce: 0 },
      attachTo: document.body,
    });

    await type(wrapper, 'a');
    await vi.advanceTimersByTimeAsync(0);
    await flushPromises();
    expect(document.querySelector('.jt-select__empty')?.textContent).toContain("Couldn't load");

    (document.querySelector('.jt-autocomplete__retry') as HTMLElement).click();
    await flushPromises();
    expect(search).toHaveBeenCalledTimes(2);
    expect(optionLabels()).toEqual(['Ada Lovelace']);
    wrapper.unmount();
  });

  it('emits search instead when there is no search prop, and shows items as given with noFilter', async () => {
    vi.useFakeTimers();
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people, noFilter: true, debounce: 100 },
      attachTo: document.body,
    });

    await type(wrapper, 'zz');
    await vi.advanceTimersByTimeAsync(100);
    expect(wrapper.emitted('search')?.at(-1)).toEqual(['zz']);
    expect(optionLabels()).toHaveLength(3);
    wrapper.unmount();
  });

  it('waits for minChars before searching', async () => {
    vi.useFakeTimers();
    const search = vi.fn(async () => people);
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, search, debounce: 0, minChars: 2 },
      attachTo: document.body,
    });
    await type(wrapper, 'a');
    await vi.advanceTimersByTimeAsync(0);
    expect(search).not.toHaveBeenCalled();
    expect(document.querySelector('.jt-select__options')).toBeNull();
    wrapper.unmount();
  });

  it('shows the label of a value from initialItems', () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, modelValue: 3, initialItems: [people[2]], search: async () => [] },
    });
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Grace Hopper');
  });

  it('toggles items as chips in multiple mode and removes the last with Backspace', async () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people, multiple: true, modelValue: [1] },
      attachTo: document.body,
    });
    expect(wrapper.findAll('.jt-chip').map((c) => c.text().replace('\u00d7', '').trim())).toEqual([
      'Ada Lovelace',
    ]);

    await type(wrapper, 'grace');
    (document.querySelector('.jt-select__option') as HTMLElement).click();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1, 3]]);

    await wrapper.setProps({ modelValue: [1, 3] });
    await wrapper.find('input').setValue('');
    await wrapper.find('input').trigger('keydown', { key: 'Backspace' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1]]);
    wrapper.unmount();
  });

  it('picks the active option with the keyboard', async () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people },
      attachTo: document.body,
    });
    await type(wrapper, 'a');
    const input = wrapper.find('input');
    await input.trigger('keydown', { key: 'ArrowDown' });
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2]);
    wrapper.unmount();
  });

  it('clears the value', async () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people, modelValue: 1, clearable: true },
    });
    await wrapper.find('[aria-label="Clear"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null]);
  });

  it('restores the selected label on blur', async () => {
    const wrapper = mount(JtAutocomplete, {
      props: { ...base, items: people, modelValue: 1 },
      attachTo: document.body,
    });
    await type(wrapper, 'xyz');
    await wrapper.find('input').trigger('blur');
    await nextTick();
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Ada Lovelace');
    wrapper.unmount();
  });

  it('aborts a running search on unmount', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const wrapper = mount(JtAutocomplete, {
      props: {
        ...base,
        debounce: 0,
        search: (_q: string, options: { signal: AbortSignal }) => {
          signal = options.signal;
          return new Promise<unknown[]>(() => {});
        },
      },
      attachTo: document.body,
    });
    await type(wrapper, 'a');
    await vi.advanceTimersByTimeAsync(0);
    wrapper.unmount();
    expect(signal?.aborted).toBe(true);
  });
});
