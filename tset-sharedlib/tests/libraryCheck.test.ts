import { isGuardianOnlyPrefKey } from '../src/types/client.types';
import {
  LIBRARY_ALLOWED_ITEMS_PREF_KEY,
  LIBRARY_CHECK_PREF_KEY,
  isLibraryCheckOn,
  isLibraryItemAllowed,
} from '../src/types/library-check.types';

describe('library check prefs (HAT-1477)', () => {
  test('only a guardian may write them: a child allowing their own book would undo the check', () => {
    expect(isGuardianOnlyPrefKey(LIBRARY_CHECK_PREF_KEY)).toBe(true);
    expect(isGuardianOnlyPrefKey(LIBRARY_ALLOWED_ITEMS_PREF_KEY)).toBe(true);
  });

  test('a kind is checked unless a guardian switched it off', () => {
    expect(isLibraryCheckOn(undefined, 'books')).toBe(true);
    expect(isLibraryCheckOn({ pdfs: false }, 'books')).toBe(true);
    expect(isLibraryCheckOn({ books: false }, 'books')).toBe(false);
  });

  test('an item is allowed only when a parent allowed it by its id', () => {
    expect(isLibraryItemAllowed({ a: { allowedAt: '2026-12-03' } }, 'a')).toBe(true);
    expect(isLibraryItemAllowed({ a: { allowedAt: '2026-12-03' } }, 'b')).toBe(false);
    expect(isLibraryItemAllowed(null, 'a')).toBe(false);
    expect(isLibraryItemAllowed({ a: { allowedAt: '2026-12-03' } }, null)).toBe(false);
  });
});
