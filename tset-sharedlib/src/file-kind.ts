/**
 * What kind of library item a file becomes (HAT-1471). Every place that saves a file as an item —
 * a phone share, Add files, the popup's Include file, a device folder, an AI app's addFile — asks
 * this one function, so an .epub is an E-Book wherever it comes in. Four separate tables used to
 * decide it, none knew EPUB, and they disagreed on audio.
 *
 * The file's own type wins when it says something; a phone or a sending app often says only
 * `application/octet-stream`, and then the name's extension decides.
 */

/** The item's secondary type for the file, and the media-ref kind the item's schema records. */
export type FileItemKind = {
  subType: 'ebook' | 'audiobook' | 'audio' | 'image' | 'video' | 'file_group';
  mediaKind: 'image' | 'video' | 'file';
};

/** A MIME type for each extension a file is commonly sent without one. */
export const MIME_TYPE_BY_EXTENSION: Readonly<Record<string, string>> = {
  epub: 'application/epub+zip',
  pdf: 'application/pdf',
  m4b: 'audio/mp4',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  aac: 'audio/aac',
  oga: 'audio/ogg',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  flac: 'audio/flac',
  wav: 'audio/wav',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  heic: 'image/heic',
  avif: 'image/avif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  txt: 'text/plain',
  md: 'text/markdown',
  markdown: 'text/markdown',
  csv: 'text/csv',
  html: 'text/html',
  htm: 'text/html',
  json: 'application/json',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  zip: 'application/zip',
};

export const EPUB_MIME_TYPE = 'application/epub+zip';

/** The file name's extension, lower case, without the dot; '' when it has none. */
export function fileExtension(filename: string | null | undefined): string {
  return String(filename || '').trim().toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || '';
}

/** The type its name gives a file, or '' for an extension not in the table. */
export function mimeTypeForFilename(filename: string | null | undefined): string {
  return MIME_TYPE_BY_EXTENSION[fileExtension(filename)] || '';
}

/** True for an EPUB, by its type or, when the type says nothing, its name. */
export function isEpubFile(mimeType: string | null | undefined, filename?: string | null): boolean {
  const type = String(mimeType || '').trim().toLowerCase();
  return type.includes('epub') || fileExtension(filename) === 'epub';
}

/** Extensions that only ever hold sound. Firefox calls an .m4b `video/mp4` (HAT-954). */
const AUDIO_ONLY_EXTENSIONS = new Set(['m4b', 'm4a', 'mp3', 'aac', 'oga', 'opus', 'flac', 'wav']);

export function fileItemKind(mimeType: string | null | undefined, filename?: string | null): FileItemKind {
  const extension = fileExtension(filename);
  let type = String(mimeType || '').trim().toLowerCase();
  if (!type || type === 'application/octet-stream') type = MIME_TYPE_BY_EXTENSION[extension] || type;

  if (isEpubFile(type, filename)) return { subType: 'ebook', mediaKind: 'file' };
  // An .m4b is an audiobook by its format (HAT-939); other sound is Audio, which the person can
  // change to a podcast episode, a song or music (HAT-971).
  if (type === 'audio/x-m4b' || extension === 'm4b') return { subType: 'audiobook', mediaKind: 'file' };
  if (type.startsWith('audio/') || (type.startsWith('video/') && AUDIO_ONLY_EXTENSIONS.has(extension))) {
    return { subType: 'audio', mediaKind: 'file' };
  }
  if (type.startsWith('image/')) return { subType: 'image', mediaKind: 'image' };
  if (type.startsWith('video/')) return { subType: 'video', mediaKind: 'video' };
  // A PDF, a Word document, a spreadsheet: a File(s) item, the type the grouped editor gives
  // several files saved as one.
  return { subType: 'file_group', mediaKind: 'file' };
}
