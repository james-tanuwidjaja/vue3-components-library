/**
 * Where a file in a `JtFileUpload` is: waiting to be sent (`pending`, also every file when there
 * is no `upload` function), being sent (`uploading`), sent (`done`) or failed or cancelled
 * (`error`).
 */
export type JtFileStatus = 'pending' | 'uploading' | 'done' | 'error';

/** One file in the `v-model` of a `JtFileUpload`. */
export interface JtFileItem<R = unknown> {
  /** Unique within the list. Set it to your own id for files that are already on the server. */
  id: string;
  name: string;
  /** Size in bytes. */
  size: number;
  /** MIME type, e.g. `image/png`. */
  type?: string;
  /** The picked file. Absent for files that came from the server. */
  file?: File;
  status: JtFileStatus;
  /** Upload progress, 0 to 100. */
  progress?: number;
  /** What your `upload` function resolved with, e.g. the stored file's id. */
  result?: R;
  /** Why the upload failed. */
  error?: string;
  /** Makes the file name a link, e.g. to download a file that is already on the server. */
  url?: string;
}

/** Options passed to the `upload` function of a `JtFileUpload`. */
export interface JtFileUploadOptions {
  /** Report progress from 0 to 100. */
  onProgress: (percent: number) => void;
  /** Aborted when the user cancels or removes the file, or the component unmounts. */
  signal: AbortSignal;
}

/** Sends one file, e.g. to a presigned URL or your API, and resolves with what to keep. */
export type JtFileUploadFn<R = unknown> = (file: File, options: JtFileUploadOptions) => Promise<R>;

/** Why a picked file was not added: its type, its size, or one too many files. */
export type JtFileRejectReason = 'type' | 'size' | 'count';

/** A picked file that was not added, from the `reject` event of `JtFileUpload`. */
export interface JtFileRejection {
  file: File;
  reason: JtFileRejectReason;
  /** The message shown under the field. */
  message: string;
}
