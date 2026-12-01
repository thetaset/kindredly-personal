import User from 'tset-sharedlib/schemas/public/User';
import {Request} from 'express';

//jwt token
export interface DataStoredInToken {
  userId: string;
  accountId: string;
  sessionId: string;
  expAtSec?: number;
  /** Limited-purpose token. 'device-agent' (Companion satellite app) is confined to DEVICE_AGENT_ALLOWED_PATHS. */
  scope?: 'device-agent';
  /** Device the scoped token was minted for. */
  deviceId?: string;
  /**
   * A five-minute token (SEC-16): `handoff` is exchanged once at /auth/tokenLogin by the desktop app,
   * `override` rides in a request body as `tempAuthToken`. Neither is a sign-in.
   */
  typ?: TempTokenType;
}

export type TempTokenType = 'handoff' | 'override';

export interface RequestWithUser extends Request {
  user: User;
}
