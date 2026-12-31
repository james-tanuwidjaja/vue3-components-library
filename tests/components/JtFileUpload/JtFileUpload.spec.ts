import { describe, it, expect, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import JtFileUpload from '@/components/JtFileUpload/JtFileUpload.vue';
import type { JtFileItem, JtFileUploadOptions } from '@/types';

const makeFile = (name: string, size = 10, type = 'text/plain') =>
  new File(['x'.repeat(size)], name, { type });

/** Picks files through the hidden input. */
async function pick(wrapper: ReturnType<typeof mount>, files: File[]) {
  const input = wrapper.find('input[type="file"]');
  Object.defineProperty(input.element, 'files', { value: files, configurable: true });
  await input.trigger('change');
}

const lastModel = (wrapper: ReturnType<typeof mount>) =>
  wrapper.emitted('update:modelValue')?.at(-1)?.[0] as JtFileItem[];

describe('JtFileUpload', () => {
  it('collects picked files as pending items without an upload function', async () => {
    const wrapper = mount(JtFileUpload, { props: { multiple: true } });
    await pick(wrapper, [makeFile('a.txt'), makeFile('b.txt')]);

    const items = lastModel(wrapper);
    expect(items.map((i) => [i.name, i.status])).toEqual([
      ['a.txt', 'pending'],
      ['b.txt', 'pending'],
    ]);
    expect(items[0].file).toBeInstanceOf(File);
    expect(wrapper.findAll('.jt-file-upload__item')).toHaveLength(2);
  });

  it('rejects files by type, size and count', async () => {
    const wrapper = mount(JtFileUpload, {
      props: { multiple: true, accept: '.txt', maxSize: 100, maxFiles: 2 },
    });
    await pick(wrapper, [
      makeFile('a.png', 10, 'image/png'),
      makeFile('big.txt', 200),
      makeFile('b.txt'),
      makeFile('c.txt'),
      makeFile('d.txt'),
    ]);

    expect(lastModel(wrapper).map((i) => i.name)).toEqual(['b.txt', 'c.txt']);
    const rejections = wrapper.emitted('reject')?.[0]?.[0] as { reason: string }[];
    expect(rejections.map((r) => r.reason)).toEqual(['type', 'size', 'count']);
    expect(wrapper.find('.jt-field__message--error').text()).toContain('big.txt is larger than');
  });

  it('replaces the file when not multiple', async () => {
    const wrapper = mount(JtFileUpload);
    await pick(wrapper, [makeFile('a.txt')]);
    await pick(wrapper, [makeFile('b.txt')]);
    expect(lastModel(wrapper).map((i) => i.name)).toEqual(['b.txt']);
    expect((wrapper.emitted('remove')?.[0]?.[0] as JtFileItem).name).toBe('a.txt');
  });

  it('uploads with progress and keeps the result', async () => {
    let options!: JtFileUploadOptions;
    let finish!: (value: unknown) => void;
    const upload = vi.fn((_file: File, opts: JtFileUploadOptions) => {
      options = opts;
      return new Promise((resolve) => (finish = resolve));
    });
    const wrapper = mount(JtFileUpload, { props: { upload } });
    await pick(wrapper, [makeFile('a.txt')]);

    expect(lastModel(wrapper)[0].status).toBe('uploading');
    options.onProgress(40);
    await flushPromises();
    expect(lastModel(wrapper)[0].progress).toBe(40);
    expect(wrapper.find('.jt-progress').exists()).toBe(true);

    finish({ id: 'f1' });
    await flushPromises();
    expect(lastModel(wrapper)[0]).toMatchObject({
      status: 'done',
      progress: 100,
      result: { id: 'f1' },
    });
  });

  it('keeps progress from parallel uploads in the same tick', async () => {
    const opts: JtFileUploadOptions[] = [];
    const upload = (_file: File, o: JtFileUploadOptions) => {
      opts.push(o);
      return new Promise(() => {});
    };
    const wrapper = mount(JtFileUpload, { props: { upload, multiple: true } });
    await pick(wrapper, [makeFile('a.txt'), makeFile('b.txt')]);
    opts[0].onProgress(10);
    opts[1].onProgress(20);
    expect(lastModel(wrapper).map((i) => i.progress)).toEqual([10, 20]);
  });

  it('marks a failed upload and retries it', async () => {
    const upload = vi
      .fn()
      .mockRejectedValueOnce(new Error('Too large for CDN'))
      .mockResolvedValueOnce('ok');
    const wrapper = mount(JtFileUpload, { props: { upload } });
    await pick(wrapper, [makeFile('a.txt')]);
    await flushPromises();
    expect(lastModel(wrapper)[0]).toMatchObject({ status: 'error', error: 'Too large for CDN' });

    await wrapper.find('.jt-file-upload__action').trigger('click');
    await flushPromises();
    expect(upload).toHaveBeenCalledTimes(2);
    expect(lastModel(wrapper)[0]).toMatchObject({ status: 'done', result: 'ok' });
  });

  it('aborts the upload when the file is removed or cancelled', async () => {
    const signals: AbortSignal[] = [];
    const upload = (_file: File, { signal }: JtFileUploadOptions) => {
      signals.push(signal);
      return new Promise(() => {});
    };
    const wrapper = mount(JtFileUpload, { props: { upload, multiple: true } });
    await pick(wrapper, [makeFile('a.txt'), makeFile('b.txt')]);
    const [a, b] = lastModel(wrapper);

    (wrapper.vm as unknown as { cancel: (id: string) => void }).cancel(a.id);
    expect(signals[0].aborted).toBe(true);
    expect(lastModel(wrapper)[0]).toMatchObject({ status: 'error', error: 'Cancel' });

    (wrapper.vm as unknown as { remove: (id: string) => void }).remove(b.id);
    expect(signals[1].aborted).toBe(true);
    expect(lastModel(wrapper).map((i) => i.name)).toEqual(['a.txt']);
    expect(wrapper.emitted('remove')?.at(-1)?.[0]).toMatchObject({ name: 'b.txt' });
  });

  it('waits for upload() with autoUpload off', async () => {
    const upload = vi.fn(async () => 'id');
    const wrapper = mount(JtFileUpload, { props: { upload, autoUpload: false } });
    await pick(wrapper, [makeFile('a.txt')]);
    expect(upload).not.toHaveBeenCalled();
    expect(lastModel(wrapper)[0].status).toBe('pending');

    await (wrapper.vm as unknown as { upload: () => Promise<void> }).upload();
    expect(upload).toHaveBeenCalledTimes(1);
    expect(lastModel(wrapper)[0].status).toBe('done');
  });

  it('shows files that are already on the server, with a link', () => {
    const wrapper = mount(JtFileUpload, {
      props: {
        modelValue: [
          { id: 's1', name: 'contract.pdf', size: 2048, status: 'done', url: '/files/s1' },
        ],
      },
    });
    const link = wrapper.find('a.jt-file-upload__name');
    expect(link.text()).toBe('contract.pdf');
    expect(link.attributes('href')).toBe('/files/s1');
    expect(wrapper.find('.jt-file-upload__meta').text()).toContain('2 KB');
  });

  it('adds dropped files and highlights the drop zone while dragging', async () => {
    const wrapper = mount(JtFileUpload);
    const drop = wrapper.find('.jt-file-upload__drop');
    await drop.trigger('dragenter');
    expect(drop.classes()).toContain('jt-file-upload__drop--active');

    await drop.trigger('drop', { dataTransfer: { files: [makeFile('d.txt')] } });
    expect(drop.classes()).not.toContain('jt-file-upload__drop--active');
    expect(lastModel(wrapper)[0].name).toBe('d.txt');
  });

  it('validates with rules', async () => {
    const wrapper = mount(JtFileUpload, {
      props: { rules: [(v: JtFileItem[]) => v.length > 0 || 'Attach a file'] },
    });
    await pick(wrapper, [makeFile('a.txt')]);
    const id = lastModel(wrapper)[0].id;
    (wrapper.vm as unknown as { remove: (id: string) => void }).remove(id);
    await flushPromises();
    expect(wrapper.find('.jt-field__message--error').text()).toBe('Attach a file');
  });

  it('aborts running uploads on unmount', async () => {
    let signal: AbortSignal | undefined;
    const wrapper = mount(JtFileUpload, {
      props: {
        upload: (_f: File, o: JtFileUploadOptions) => {
          signal = o.signal;
          return new Promise(() => {});
        },
      },
    });
    await pick(wrapper, [makeFile('a.txt')]);
    wrapper.unmount();
    expect(signal?.aborted).toBe(true);
  });

  it('shows the name as text when the url would run a script', () => {
    const wrapper = mount(JtFileUpload, {
      props: {
        modelValue: [
          { id: '1', name: 'bad.pdf', size: 1, status: 'done', url: 'javascript:alert(1)' },
        ],
      },
    });
    expect(wrapper.find('a').exists()).toBe(false);
    expect(wrapper.find('.jt-file-upload__name').text()).toBe('bad.pdf');
  });
});
