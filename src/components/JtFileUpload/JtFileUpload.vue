<template>
  <JtFieldShell
    :label="label"
    :required="required"
    :for-id="inputId"
    :error="shownError"
    :hint="hint"
  >
    <div class="jt-file-upload">
      <div
        v-if="canAdd"
        class="jt-file-upload__drop"
        :class="{
          'jt-file-upload__drop--active': dragging,
          'jt-file-upload__drop--error': !!shownError,
        }"
        @dragenter.prevent="onDragEnter"
        @dragover.prevent
        @dragleave="onDragLeave"
        @drop.prevent="onDrop"
      >
        <input
          :id="inputId"
          ref="input"
          class="jt-file-upload__input"
          type="file"
          :name="name"
          :accept="accept"
          :multiple="multiple"
          @change="onChange"
        />
        <slot name="drop" :browse="browse">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="M12 16V4m-5 5 5-5 5 5M4 20h16" />
          </svg>
          <span>
            {{ dropText }}
            <button type="button" class="jt-file-upload__browse" @click="browse">
              {{ browseText }}
            </button>
          </span>
        </slot>
      </div>

      <ul v-if="list.length" class="jt-file-upload__list">
        <li
          v-for="item in list"
          :key="item.id"
          class="jt-file-upload__item"
          :class="{ 'jt-file-upload__item--error': item.status === 'error' }"
        >
          <slot
            name="item"
            :item="item"
            :remove="() => remove(item.id)"
            :retry="() => retry(item.id)"
          >
            <div class="jt-file-upload__info">
              <a
                v-if="safeHref(item.url)"
                class="jt-file-upload__name"
                :href="safeHref(item.url)"
                target="_blank"
                rel="noopener"
              >
                {{ item.name }}
              </a>
              <span v-else class="jt-file-upload__name">{{ item.name }}</span>
              <span class="jt-file-upload__meta">
                {{ formatFileSize(item.size) }}
                <template v-if="item.status === 'error'">&middot; {{ item.error }}</template>
                <template v-else-if="item.status === 'uploading'">
                  &middot; {{ Math.round(item.progress ?? 0) }}%
                </template>
              </span>
              <JtProgress
                v-if="item.status === 'uploading'"
                :value="item.progress ?? 0"
                size="sm"
                :label="item.name"
              />
            </div>
            <button
              v-if="item.status === 'error' && item.file && upload && !disabled"
              type="button"
              class="jt-file-upload__action"
              @click="retry(item.id)"
            >
              {{ retryText }}
            </button>
            <button
              v-if="!disabled"
              type="button"
              class="jt-file-upload__action"
              :aria-label="`${item.status === 'uploading' ? cancelText : removeText} ${item.name}`"
              @click="remove(item.id)"
            >
              &times;
            </button>
          </slot>
        </li>
      </ul>
    </div>
  </JtFieldShell>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  ref,
  shallowRef,
  toRaw,
  useId,
  useTemplateRef,
  watch,
} from 'vue';

import JtFieldShell from '../internal/JtFieldShell.vue';
import JtProgress from '../JtProgress/JtProgress.vue';
import { useField } from '@/composables';
import { formatFileSize, matchesAccept, safeHref } from '@/utils';
import type { JtFileItem, JtFileRejection, JtFileUploadFn, ValidationRule } from '@/types';

const props = withDefaults(
  defineProps<{
    /** The files: picked ones and, for an edit page, ones already on the server. */
    modelValue?: JtFileItem[];
    /**
     * Sends one file and resolves with what to keep in the item's `result`, e.g. an id. Without
     * it, files stay `pending` and you send them yourself, e.g. in your form's data.
     */
    upload?: JtFileUploadFn<any>;
    /** Start uploading as soon as files are picked. Off: call `upload()` through a ref. */
    autoUpload?: boolean;
    /** File types, like the file input's: `.pdf,image/*`. */
    accept?: string;
    /** Largest file size in bytes. */
    maxSize?: number;
    /** Most files in the list (with `multiple`). */
    maxFiles?: number;
    /** Allow several files. Without it a new file replaces the current one. */
    multiple?: boolean;
    label?: string;
    hint?: string;
    name?: string;
    dropText?: string;
    browseText?: string;
    retryText?: string;
    removeText?: string;
    cancelText?: string;
    /** Message for a file of the wrong type. `{name}` is replaced with the file's name. */
    typeErrorText?: string;
    /** Message for a file that is too big. `{name}` and `{max}` are replaced. */
    sizeErrorText?: string;
    /** Message when there are too many files. `{max}` is replaced. */
    countErrorText?: string;
    rules?: ValidationRule<any>[];
    errorMessages?: string;
    required?: boolean;
    disabled?: boolean;
  }>(),
  {
    modelValue: undefined,
    upload: undefined,
    autoUpload: true,
    accept: undefined,
    maxSize: undefined,
    maxFiles: undefined,
    dropText: 'Drop files here or',
    browseText: 'browse',
    retryText: 'Retry',
    removeText: 'Remove',
    cancelText: 'Cancel',
    typeErrorText: "{name} isn't an allowed file type",
    sizeErrorText: '{name} is larger than {max}',
    countErrorText: 'You can add up to {max} files',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: JtFileItem[]];
  /** Picked files that weren't added, with the reason. */
  reject: [rejections: JtFileRejection[]];
  /** A file was removed, e.g. to delete it from your server. */
  remove: [item: JtFileItem];
}>();

const inputId = useId();
const input = useTemplateRef<HTMLInputElement>('input');

// The list is kept here and sent out as a new array on each change, so updates that land in
// the same tick (two files' progress) don't overwrite each other while the parent catches up.
const list = shallowRef<JtFileItem[]>(props.modelValue ?? []);
let lastEmitted: JtFileItem[] | undefined = props.modelValue;
watch(
  () => props.modelValue,
  (value) => {
    if (value && lastEmitted && toRaw(value) === toRaw(lastEmitted)) return;
    lastEmitted = value;
    // Files dropped from outside stop uploading.
    const ids = new Set((value ?? []).map((item) => item.id));
    for (const id of [...controllers.keys()]) if (!ids.has(id)) abort(id);
    list.value = value ?? [];
  },
);

function commit(next: JtFileItem[]): void {
  list.value = next;
  lastEmitted = next;
  emit('update:modelValue', next);
}

function patch(id: string, changes: Partial<JtFileItem>): void {
  if (!list.value.some((item) => item.id === id)) return;
  commit(list.value.map((item) => (item.id === id ? { ...item, ...changes } : item)));
}

const canAdd = computed(
  () =>
    !props.disabled &&
    (!props.multiple || props.maxFiles === undefined || list.value.length < props.maxFiles),
);

/* Adding files ------------------------------------------------------------------------- */

const rejected = ref('');
const dragging = ref(false);
let dragDepth = 0;
let seq = 0;

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

function add(files: File[]): void {
  if (props.disabled || !files.length) return;
  const rejections: JtFileRejection[] = [];
  const accepted: File[] = [];
  for (const file of files) {
    if (!matchesAccept(file, props.accept)) {
      rejections.push({
        file,
        reason: 'type',
        message: fill(props.typeErrorText, { name: file.name }),
      });
    } else if (props.maxSize !== undefined && file.size > props.maxSize) {
      const max = formatFileSize(props.maxSize);
      rejections.push({
        file,
        reason: 'size',
        message: fill(props.sizeErrorText, { name: file.name, max }),
      });
    } else {
      accepted.push(file);
    }
  }

  let kept = props.multiple ? accepted : accepted.slice(0, 1);
  if (props.multiple && props.maxFiles !== undefined) {
    const room = Math.max(0, props.maxFiles - list.value.length);
    for (const file of kept.slice(room)) {
      rejections.push({
        file,
        reason: 'count',
        message: fill(props.countErrorText, { max: String(props.maxFiles) }),
      });
    }
    kept = kept.slice(0, room);
  }

  rejected.value = rejections.map((rejection) => rejection.message).join('. ');
  if (rejections.length) emit('reject', rejections);
  if (!kept.length) return;

  const items: JtFileItem[] = kept.map((file) => ({
    id: `jt-file-${++seq}-${Date.now()}`,
    name: file.name,
    size: file.size,
    type: file.type,
    file,
    status: 'pending',
    progress: 0,
  }));
  if (props.multiple) {
    commit([...list.value, ...items]);
  } else {
    for (const item of list.value) {
      abort(item.id);
      emit('remove', item);
    }
    commit(items);
  }
  onFieldBlur();
  if (props.upload && props.autoUpload) for (const item of items) void send(item.id);
}

function browse(): void {
  if (!props.disabled) input.value?.click();
}

function onChange(event: Event): void {
  const target = event.target as HTMLInputElement;
  add([...(target.files ?? [])]);
  // Let the same file be picked again after it was removed.
  target.value = '';
}

function onDragEnter(): void {
  dragDepth++;
  dragging.value = true;
}

function onDragLeave(): void {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dragging.value = false;
}

function onDrop(event: DragEvent): void {
  dragDepth = 0;
  dragging.value = false;
  add([...(event.dataTransfer?.files ?? [])]);
}

/* Uploading ---------------------------------------------------------------------------- */

const controllers = new Map<string, AbortController>();

function abort(id: string): void {
  controllers.get(id)?.abort();
  controllers.delete(id);
}

async function send(id: string): Promise<void> {
  const item = list.value.find((entry) => entry.id === id);
  if (!props.upload || !item?.file || item.status === 'uploading') return;
  abort(id);
  const controller = new AbortController();
  controllers.set(id, controller);
  patch(id, { status: 'uploading', progress: 0, error: undefined });
  try {
    const result = await props.upload(item.file, {
      signal: controller.signal,
      onProgress: (percent) => {
        if (controllers.get(id) === controller) {
          patch(id, { progress: Math.min(100, Math.max(0, percent)) });
        }
      },
    });
    if (controllers.get(id) !== controller) return;
    patch(id, { status: 'done', progress: 100, result });
  } catch (error) {
    if (controllers.get(id) !== controller) return;
    patch(id, {
      status: 'error',
      error: error instanceof Error && error.message ? error.message : 'Upload failed',
    });
  } finally {
    if (controllers.get(id) === controller) controllers.delete(id);
  }
}

/** Upload every pending file, e.g. with `auto-upload` off. Resolves when all have finished. */
async function uploadAll(): Promise<void> {
  await Promise.all(
    list.value.filter((item) => item.status === 'pending').map((item) => send(item.id)),
  );
}

/** Try a failed or cancelled file again. */
function retry(id: string): Promise<void> {
  return send(id);
}

/** Stop a file's upload; it stays in the list as failed, so it can be retried. */
function cancel(id: string): void {
  if (!controllers.has(id)) return;
  abort(id);
  patch(id, { status: 'error', error: props.cancelText });
}

/** Take a file out of the list, stopping its upload. */
function remove(id: string): void {
  const item = list.value.find((entry) => entry.id === id);
  if (!item) return;
  abort(id);
  commit(list.value.filter((entry) => entry.id !== id));
  emit('remove', item);
  onFieldBlur();
}

onBeforeUnmount(() => {
  for (const id of [...controllers.keys()]) abort(id);
});

/* Validation --------------------------------------------------------------------------- */

const { errorMessage, onBlur: onFieldBlur } = useField<JtFileItem[]>({
  getValue: () => list.value,
  setValue: (value) => commit(value ?? []),
  rules: () => props.rules,
  name: () => props.name,
  errorMessage: () => props.errorMessages,
});

const shownError = computed(() => errorMessage.value || rejected.value);

defineExpose({ upload: uploadAll, retry, cancel, remove, browse });
</script>
