/**
 * Search finds links shared in posts (HAT-1539). The server cannot read them, so each person's
 * device keeps its own list, filled from `/feed/sharedLinks/changes` and searched there.
 */

/** A post's place in someone's feed. The id settles two posts in the same instant. */
export interface FeedPlace {
  at: string;
  feedId: string;
}

/** One of `after`, `before`, `feedIds`, `idsFrom`, or none of them for the newest posts. */
export interface SharedLinksChangesRequest {
  /** Posts newer than this place, oldest first. */
  after?: FeedPlace;
  /** Posts older than this place, newest first. */
  before?: FeedPlace;
  /** These posts, for one this device could not read before, or never got. */
  feedIds?: string[];
  /** No posts: the ids of those still there from this place on. */
  idsFrom?: FeedPlace;
  /** Also count the posts still there from this place on. */
  countFrom?: FeedPlace;
  limit?: number;
}

/** A post's words and links as stored, encrypted when the post is. Never its photos or files. */
export interface SharedLinksPost {
  feedId: string;
  at: string;
  postId: string;
  userId: string;
  username: string | null;
  displayedName: string | null;
  data: any;
  attachedItems: any[];
  encInfo: any;
  encrypted: boolean;
}

export interface SharedLinksChangesResponse {
  posts: SharedLinksPost[];
  hasMore: boolean;
  count?: number;
  feedIds?: string[];
}

/** Background handlers only: nothing below is sent to the server. */
export interface SharedLinkMatch {
  /** The address, or the item for something without one. */
  key: string;
  postId: string;
  /** When it reached this person's feed. */
  sharedAt: string;
  sharedBy: {userId: string; name: string};
  /** The link as the post carries it: type, itemId, bundleId and the item in `data`. */
  attachment: any;
  /** Only written in the post's words: a plain address, with nothing attached. */
  fromWords: boolean;
}

export interface SearchSharedLinksResponse {
  links: SharedLinkMatch[];
}

export interface ReadSharedLinksResponse {
  /** The list changed, so a search on screen asks again. */
  changed: boolean;
  /** There is more to read: ask again. */
  more: boolean;
}
