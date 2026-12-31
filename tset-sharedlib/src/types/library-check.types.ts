/**
 * Library content gets the child-safety check web pages get (HAT-1477): a book, a PDF, a note or a
 * file's words, checked against the child's own filter by the background route
 * `/content/libraryCheck` before the child reads it.
 */

/** The kinds of library content a guardian can switch the check off for, one switch each. */
export type LibraryCheckKind = 'books' | 'pdfs' | 'notes' | 'files';

export const LIBRARY_CHECK_KINDS: readonly LibraryCheckKind[] = ['books', 'pdfs', 'notes', 'files'];

/**
 * A child's pref (guardian-only): which kinds are checked. A kind not named is checked, so a child
 * with no setting has every kind checked.
 */
export const LIBRARY_CHECK_PREF_KEY = 'filters.libraryCheck';
export type LibraryCheckSetting = Partial<Record<LibraryCheckKind, boolean>>;

/**
 * A child's pref (guardian-only): the items a parent allowed after the check stopped them, by item
 * id. An allowed item opens unchecked, as an allowed site opens unfiltered (HAT-1192).
 */
export const LIBRARY_ALLOWED_ITEMS_PREF_KEY = 'filters.libraryAllowedItems';
export type LibraryAllowedItems = Record<string, { allowedAt: string; allowedBy?: string }>;

export function isLibraryCheckOn(setting: unknown, kind: LibraryCheckKind): boolean {
  const value = setting && typeof setting === 'object' ? (setting as LibraryCheckSetting)[kind] : undefined;
  return value !== false;
}

export function isLibraryItemAllowed(allowed: unknown, itemId: string | null | undefined): boolean {
  if (!itemId || !allowed || typeof allowed !== 'object') return false;
  return !!(allowed as LibraryAllowedItems)[itemId];
}

export type LibraryCheckRequest = {
  kind: LibraryCheckKind;
  /** The item the words belong to: a parent's allow is kept by it. */
  itemId?: string | null;
  title: string;
  /**
   * The words. Left out to ask first: not a child, a kind switched off, an allowed item or a file
   * read before answers without them; otherwise the answer is `needsText`.
   */
  text?: string;
  /**
   * The file the words come from (its file id), when they are a file's: what the words held is
   * kept on the device by it, so the same file is read once, not on every open.
   */
  contentKey?: string;
};

/**
 * `/content/libraryCheck`'s answer.
 * - `checked: false` — not checked: not a child, the kind is switched off, or a parent allowed it.
 * - `needsText` — asked without the words, and the device holds no reading of this file yet.
 * - `blocked` — the child's filter would block a page with these words; a parent can allow it.
 *   `unchecked` when the check could not run (filters unreadable): nothing unchecked is shown.
 * - otherwise shown, with `censorWords` masked when the child's filter censors bad words.
 */
export type LibraryCheckResult =
  | { checked: false }
  /** Asked without the words, and none are kept for this file: send them. */
  | { checked: true; needsText: true }
  | { checked: true; blocked: 'sexual' | 'strong-language' | 'unchecked' }
  | { checked: true; blocked: null; censorWords: string[] };

/** The access request a child sends to ask a parent to allow an item the check stopped. */
export const LIBRARY_CONTENT_REQUEST_TYPE = 'itemContent';
