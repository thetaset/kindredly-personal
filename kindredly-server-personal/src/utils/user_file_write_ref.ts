/**
 * Where an app may upload a user file (SEC-6 step 3). The refTypes apps upload to, each with its
 * own rule, and only safe names. Returns why a ref is refused, or null when it may be written.
 *
 *  - `item`: banners, attachments, snapshots, page pictures (the edit check runs separately);
 *  - `post`: a draft's files, under a fresh `postdraft_<uuid>` id (FeedService.ts);
 *  - `publish`: a publish's temporary files, named `pubtmp_…` (CollectionClientPublishService.ts).
 *
 * Every part must be non-empty, hold no `/`, `\` or NUL, and not be `.` or `..`: on a box's file
 * storage a refType of `x/../item` stays inside the root but would skip the item check.
 */
export function userFileWriteRefProblem(fileInfo: {
  refType?: unknown;
  refId?: unknown;
  filename?: unknown;
}): string | null {
  const parts = [fileInfo.refType, fileInfo.refId, fileInfo.filename];
  if (!parts.every((p) => typeof p === 'string' && p.length > 0 && p !== '.' && p !== '..' && !/[/\\\0]/.test(p))) {
    return 'unsafe_name';
  }
  const {refType, refId, filename} = fileInfo as {refType: string; refId: string; filename: string};
  if (refType === 'item') return null;
  if (refType === 'post') return refId.startsWith('postdraft_') ? null : 'post_ref';
  if (refType === 'publish') return filename.startsWith('pubtmp_') ? null : 'publish_name';
  return 'ref_type';
}
