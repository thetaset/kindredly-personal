
export default  interface UserPerm {
  _id?: string;

  userId?: string | null;

  itemId?: string | null;

  permission?: string | null;

  /**
   * LEGACY (DB-only): `user_perm.inLibrary` exists in older schemas but is deprecated.
   * Do not use in app code; use `notInLibrary` instead.
   */
  // inLibrary?: boolean | null;

  /**
   * Preferred flag (new): when true, user has permission but item should NOT appear in their library.
   * Default is false (i.e., it *is* in the library) unless a share flow sets it true.
   */
  notInLibrary?: boolean | null;

  sharedByUserId?: string | null;

  /**
   * Who took the item out of this person's library (Remove from library), while it is out: the
   * person themselves, or a guardian. A child in library mode may put back what they took out, and
   * never what a guardian did (HAT-1576, CRF-2). Null when nobody took it out: a share still
   * waiting for them, which they ask for unless a guardian sent it (HAT-1538).
   */
  takenOutByUserId?: string | null;

  /**
   * True on a friend's row that a post made for them (CRF-15): taking them off the post, or deleting
   * it, takes the row back. Null for one shared by name, and for any from before the column.
   */
  givenByPost?: boolean | null;

  createdAt?: Date | null;
}
