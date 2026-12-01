/**
 * What GET /content/:refType/:refId/:filename may serve without a sign-in (SEC-5): the two kinds of
 * picture the apps load from it, and nothing else in user storage.
 *
 *  - a profile picture: `userprofile/default/<imageId>[_pre].<ext>` (ProfileImage.vue);
 *  - a picture in a post from before post files were encrypted:
 *    `post/<postId>/<imageId>[_pre].<ext>` (ViewPostAttachment.vue). The route also checks that no
 *    user_file record sits at that key, because a post file with a record is read through
 *    /userfile/*, which needs a sign-in.
 *
 * A stored user file, a chunk (`<name>__chunk_N`) or a preview (`_preview_`) is never one of these.
 */

const PICTURE_TYPES: Record<string, string> = {
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  heic: 'image/heic',
  bmp: 'image/bmp',
  'svg+xml': 'image/svg+xml',
};

const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const PICTURE_NAME = /^([A-Za-z0-9][A-Za-z0-9_-]{0,127}?)(_pre)?\.(jpeg|jpg|png|gif|webp|avif|heic|bmp|svg\+xml)$/;

export type PublicContentKind = 'profilePicture' | 'postPicture';

/** The kind of public picture a /content/ key names, or null when it names anything else. */
export function publicContentKind(refType: string, refId: string, filename: string): PublicContentKind | null {
  if (typeof refType !== 'string' || typeof refId !== 'string' || typeof filename !== 'string') return null;
  if (filename.includes('__chunk_') || filename.includes('_preview_')) return null;
  if (!PICTURE_NAME.test(filename)) return null;
  if (refType === 'userprofile' && refId === 'default') return 'profilePicture';
  if (refType === 'post' && ID.test(refId)) return 'postPicture';
  return null;
}

/** The Content-Type a public picture is sent with, from its extension. */
export function publicContentType(filename: string): string | null {
  const ext = filename.slice(filename.lastIndexOf('.') + 1).toLowerCase();
  return PICTURE_TYPES[ext] ?? null;
}
