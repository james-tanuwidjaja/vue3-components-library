<template>
  <DocPage
    eyebrow="Form inputs"
    title="File Upload"
    since="0.14.0"
    lead="Drag and drop or browse, with file type and size rules, upload progress and a list of attached files."
  >
    <p>
      The model is a list of
      <code>JtFileItem</code>
      : each file's
      <code>name</code>
      ,
      <code>size</code>
      , the picked
      <code>file</code>
      , its
      <code>status</code>
      (
      <code>pending</code>
      ,
      <code>uploading</code>
      ,
      <code>done</code>
      or
      <code>error</code>
      ),
      <code>progress</code>
      and what your upload resolved with as
      <code>result</code>
      . Files of the wrong type or size, or one too many, are not added: the field says why and
      emits
      <code>reject</code>
      .
    </p>
    <p>
      The component doesn't talk to a server itself. Pass an
      <code>upload</code>
      function that sends one file, reports progress and resolves with what to keep, such as the
      stored file's id; it gets a
      <code>signal</code>
      that aborts when the user cancels or removes the file. That fits any backend: a presigned URL
      straight to storage, your API, or chunks. Without
      <code>upload</code>
      , files stay
      <code>pending</code>
      for you to send with your form.
    </p>

    <DocExample
      :component="Single"
      :source="SingleSrc"
      title="Single file"
      description="The default: one file, and a new pick replaces it. Without an upload function the file stays in the model as pending."
    />
    <DocExample
      :component="Multiple"
      :source="MultipleSrc"
      title="Multiple files"
      description="Set multiple to add every picked or dropped file to the list."
    />
    <DocExample
      :component="Upload"
      :source="UploadSrc"
      title="Upload as files are picked"
      description="Progress, cancel (&times;) and Retry come built in. Name a file with fail to see an error. The form keeps the ids and waits while anything is uploading."
    />
    <DocExample
      :component="FormData"
      :source="FormDataSrc"
      title="Send the files with your form"
      description="Without upload, the picked File objects are in the model for your own FormData (or base64, for very small files). Without multiple, a new file replaces the old one."
    />
    <DocExample
      :component="Existing"
      :source="ExistingSrc"
      title="Files already on the server"
      description="Put saved files in the model with status 'done' and a url. The remove event tells you which to detach."
    />

    <h2>Upload recipes</h2>
    <p>
      <strong>Straight to storage (recommended for large files).</strong>
      Your API returns a presigned URL and an id, and the browser sends the file to storage itself,
      so the file never passes through your API, its gateway or a CDN body-size limit. Save the id
      with the form; clean up uploads that are never saved.
    </p>
    <DocCode :code="presignedCode" lang="typescript" />
    <p>
      <strong>Your API first, then the id.</strong>
      Post the file on its own and keep the id it returns; the form then saves only ids.
      <code>fetch</code>
      can't report upload progress, so this uses
      <code>XMLHttpRequest</code>
      .
    </p>
    <DocCode :code="xhrCode" lang="typescript" />
    <p>
      <strong>In chunks.</strong>
      When every request must stay under a size limit, send slices of the file and let your API put
      them back together. Adapt the requests to your API, or to a protocol such as tus or S3
      multipart.
    </p>
    <DocCode :code="chunkCode" lang="typescript" />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events and slots" :rows="apiEvents" />
    <DocApiTable title="Ref" :rows="apiExpose" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import DocCode from '../../components/DocCode.vue';
import type { ApiRow } from '../../types';

import Single from '../../examples/file-upload/Single.vue';
import SingleSrc from '../../examples/file-upload/Single.vue?raw';
import Multiple from '../../examples/file-upload/Multiple.vue';
import MultipleSrc from '../../examples/file-upload/Multiple.vue?raw';
import Upload from '../../examples/file-upload/Upload.vue';
import UploadSrc from '../../examples/file-upload/Upload.vue?raw';
import FormData from '../../examples/file-upload/FormData.vue';
import FormDataSrc from '../../examples/file-upload/FormData.vue?raw';
import Existing from '../../examples/file-upload/Existing.vue';
import ExistingSrc from '../../examples/file-upload/Existing.vue?raw';

const presignedCode = `
import type { JtFileUploadFn } from '@james-tanuwidjaja/vue3-components';

// <JtFileUpload v-model="files" :upload="uploadToStorage" />
export const uploadToStorage: JtFileUploadFn<string> = async (file, { onProgress, signal }) => {
  // 1. Ask your API for a presigned PUT URL and the new file's id.
  const res = await fetch('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
    signal,
  });
  const { id, url } = await res.json();

  // 2. Send the file straight to storage, with progress.
  await put(url, file, onProgress, signal);
  return id; // kept as item.result
};

function put(url: string, file: File, onProgress: (p: number) => void, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(\`Upload failed (\${xhr.status})\`)));
    xhr.onerror = () => reject(new Error('Network error'));
    signal.addEventListener('abort', () => xhr.abort());
    xhr.send(file);
  });
}
`;

const xhrCode = `
import type { JtFileUploadFn } from '@james-tanuwidjaja/vue3-components';

export const uploadToApi: JtFileUploadFn<string> = (file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    const body = new FormData();
    body.append('file', file);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/files');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    xhr.onload = () =>
      xhr.status < 300
        ? resolve(JSON.parse(xhr.responseText).id)
        : reject(new Error(\`Upload failed (\${xhr.status})\`));
    xhr.onerror = () => reject(new Error('Network error'));
    signal.addEventListener('abort', () => xhr.abort());
    xhr.send(body);
  });
`;

const chunkCode = `
import type { JtFileUploadFn } from '@james-tanuwidjaja/vue3-components';

const CHUNK_SIZE = 150 * 1024; // under the limit, with room for headers

export const uploadInChunks: JtFileUploadFn<string> = async (file, { onProgress, signal }) => {
  // Start an upload session; your API returns its id.
  const start = await fetch('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: file.name, size: file.size }),
    signal,
  });
  const { uploadId } = await start.json();

  for (let offset = 0; offset < file.size; offset += CHUNK_SIZE) {
    const res = await fetch(\`/api/uploads/\${uploadId}/chunks?offset=\${offset}\`, {
      method: 'PUT',
      body: file.slice(offset, offset + CHUNK_SIZE),
      signal,
    });
    if (!res.ok) throw new Error(\`Chunk failed (\${res.status})\`);
    onProgress(((offset + CHUNK_SIZE) / file.size) * 100);
  }

  // Ask your API to join the chunks; it returns the stored file's id.
  const done = await fetch(\`/api/uploads/\${uploadId}/complete\`, { method: 'POST', signal });
  return (await done.json()).id;
};
`;

const apiProps: ApiRow[] = [
  { name: 'modelValue', type: 'JtFileItem[]', default: '[]', description: 'The files.' },
  {
    name: 'upload',
    type: '(file, { onProgress, signal }) => Promise<R>',
    description: 'Sends one file; what it resolves with becomes item.result.',
  },
  {
    name: 'autoUpload',
    type: 'boolean',
    default: 'true',
    description: 'Upload as files are picked. Off: call upload() through a ref.',
  },
  {
    name: 'accept',
    type: 'string',
    description: "File types, like the file input's: .pdf,image/*",
  },
  { name: 'maxSize', type: 'number', description: 'Largest file, in bytes.' },
  { name: 'maxFiles', type: 'number', description: 'Most files in the list (with multiple).' },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: 'Allow several files. Without it a new file replaces the current one.',
  },
  { name: 'dropText', type: 'string', default: "'Drop files here or'", description: '' },
  { name: 'browseText', type: 'string', default: "'browse'", description: '' },
  { name: 'retryText, removeText, cancelText', type: 'string', description: 'Button texts.' },
  {
    name: 'typeErrorText, sizeErrorText, countErrorText',
    type: 'string',
    description: 'Messages for rejected files; {name} and {max} are filled in.',
  },
  { name: 'rules', type: 'ValidationRule[]', description: 'Validation rules on the list.' },
  {
    name: 'label, hint, name, required, disabled, errorMessages',
    type: '',
    description: 'As on the other fields.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'reject',
    type: '(rejections: JtFileRejection[])',
    description: "Files that weren't added: { file, reason: 'type' | 'size' | 'count', message }.",
  },
  {
    name: 'remove',
    type: '(item: JtFileItem)',
    description: 'A file was removed or replaced, e.g. to delete it on your server.',
  },
  { name: '#drop', type: '{ browse }', description: 'Replaces the drop zone content.' },
  {
    name: '#item',
    type: '{ item, remove, retry }',
    description: 'Replaces how a file in the list looks.',
  },
];

const apiExpose: ApiRow[] = [
  {
    name: 'upload()',
    type: '() => Promise<void>',
    description: 'Upload every pending file; resolves when all have finished.',
  },
  {
    name: 'retry(id)',
    type: '(id: string) => Promise<void>',
    description: 'Try a failed file again.',
  },
  {
    name: 'cancel(id)',
    type: '(id: string) => void',
    description: 'Stop an upload; the file stays, marked failed.',
  },
  { name: 'remove(id)', type: '(id: string) => void', description: 'Take a file out.' },
  { name: 'browse()', type: '() => void', description: 'Open the file picker.' },
];
</script>
