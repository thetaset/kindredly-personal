export default interface UserPref {
  _id?: string;
  userId?: string;
  key?: string;
  value?: Record<string, any> | null;
  updatedAt?: Date | null;
}

export const userPrefDefaults = {
  notificationSettings: {
    // An access request is a child waiting on an answer. If the guardian asked for
    // no email but has no device that can receive push, this still mails them
    // (HAT-1455). On by default: silence is the failure it exists to prevent.
    //
    // Since HAT-1467 it is the rule for every notification that can be emailed, not
    // just access requests: push is the one delivery, and email is what reaches
    // someone whose devices cannot take a push. That is why most categories below
    // start with email off and push on — one notice in one place. Device protection
    // and safety alerts are the exception: they start with both on (founder,
    // 2026-12-03).
    emailWhenPushUnavailable: true,
    categories: {
      NEW_COMMENT: {
        email: false,
        push: true,
      },
      NEW_POST: {
        email: false,
        push: true,
      },
      FRIEND_REQUEST: {
        email: false,
        push: true,
      },
      SHARED_ITEM: {
        email: false,
        push: true,
      },
      NEW_ITEM: {
        // Never emailed: the type is not in `createAndSendEmail`'s list, so this
        // used to read On in Settings and send nothing. Off, and the settings row
        // has no Email switch (HAT-1455).
        email: false,
        push: false,
      },
      // A child asking for access is blocking on an answer, so it needs its own
      // entry to escape DEFAULT's push: false — without one the parent learned of
      // a request only by opening the app or checking mail, while the child got a
      // push the moment it was answered. Push starts on; email is the fallback for
      // a guardian with no device that can take a push (HAT-1467), and the row in
      // Notification Settings lets each guardian turn either on.
      ACCESS_REQUEST: {
        email: false,
        push: true,
      },
      ACCESS_REQUEST_UPDATE: {
        email: false,
        push: true,
      },
      // Protection on a child's device was tampered with or turned off (never for a
      // device that is merely offline). Needs its own entry because an unlisted type
      // falls through to DEFAULT, which is push: false — this alert is time-critical
      // and must not be silent by default. Emailed as well as pushed unless the
      // guardian turns email off (founder, 2026-12-03).
      DEVICE_PROTECTION_ALERT: {
        email: true,
        push: true,
      },
      // Kinbot gave a child its self-harm help reply (EUP-12). Both channels on by
      // default: a parent should not have to find this setting before it can reach
      // them (founder, 2026-12-03).
      CHILD_SAFETY_ALERT: {
        email: true,
        push: true,
      },
      // New apps on a child's phone. Push on, email off: it is worth a glance when
      // it happens and worthless a day later, and routine enough that mailing every
      // batch would train parents to filter the whole sender.
      DEVICE_APP_REVIEW: {
        email: false,
        push: true,
      },
      // The assistant answering a request on a parent's behalf. Push starts ON (2026-12-02,
      // HAT-1455): the point of turning this on is that the parent stops answering requests, so
      // the phone should still say one was answered. Email stays off — it is not in
      // `createAndSendEmail`'s list and the settings row has no Email switch.
      LIBRARY_AUTO_APPROVAL_APPROVED: {
        email: false,
        push: true,
      },
      // What a curator found after you reported a catalog item. Push on, email off: the
      // person asked a question and is waiting on the answer, but it is not urgent mail.
      CURATION_REVIEW_RESULT: {
        email: false,
        push: true,
      },
      // A child finished a part of Digital citizenship (HAT-577). Push off until a guardian
      // turns it on: a child can finish several parts in one sitting, and the in-app notice is
      // written either way. Never emailed.
      LESSON_PART_DONE: {
        email: false,
        push: false,
      },
      // A child asked for a Helper AI helper (HAT-1105). Push on: the child is waiting on an
      // answer, and it is at most five a day. Never emailed.
      HELPER_REQUEST: {
        email: false,
        push: true,
      },
      // Family Downtime started, on an admin's phone (HAT-380). Push only: an email
      // would still be in the inbox long after downtime ended.
      FAMILY_DOWNTIME: {
        email: false,
        push: true,
      },
      // A connected AI app asking an adult's permission (HAT-690). Push only: the request lasts ten
      // minutes, and the AI app is waiting on it.
      AI_APP_PERMISSION: {
        email: false,
        push: true,
      },
      // Each child's activity, now and then (HAT-655). `frequency` is 'weekly' (Sunday evening),
      // 'daily' (every evening) or 'off'; off sends nothing at all, not even the in-app notice.
      ACTIVITY_REPORT: {
        email: false,
        push: true,
        frequency: 'weekly',
      },
      // Your move in a family game (HAT-1384). Push on: the game waits on this person. Held at
      // bedtime and in Family Downtime by the sender's side, never emailed.
      FAMILY_GAME_TURN: {
        email: false,
        push: true,
      },
      DEFAULT: {
        email: true,
        push: false,
      }
    },
  },
};
