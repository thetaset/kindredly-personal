import {config} from '@/config';
import {PasskeyCredentialRepo} from '@/db/passkey_credential.repo';
import {HttpException} from '@/exceptions/HttpException';
import {logger} from '@/utils/logger';
import {v4 as uuidv4} from 'uuid';
import {injectable} from 'inversify';
import {
  PasskeyChallengeResponse,
  PasskeyCredential,
  PasskeyRegisterRequest,
  PasskeyAuthenticateRequest,
  AuthResponse,
  type PasskeyChallengeRequest,
} from 'tset-sharedlib/api';
import * as crypto from 'crypto';
import {getKeyValueStore} from '@/base/runtime.factory';
import {_createToken, canRenewSignIn, removeSensitiveInfoFromUser} from '@/utils/auth_utils';
import {UserRepo} from '@/db/user.repo';
import {KeyEntryRepo} from '@/db/key_entry.repo';
import {credentialTagFromDigest, passkeyKeyIdsForCredential} from 'tset-sharedlib/passkey-unlock-keys';
import {decryptPassword} from '@/utils/crypto_util';

const CHALLENGE_PREFIX = 'passkey_challenge:';
const CHALLENGE_TTL_SECONDS = 300; // 5 minutes

@injectable()
class PasskeyService {
  private passkeyRepo = new PasskeyCredentialRepo();
  private userRepo = new UserRepo();
  private keyEntryRepo = new KeyEntryRepo();
  private redis = getKeyValueStore();

  /**
   * Store a challenge in Redis with TTL
   */
  private async storeChallenge(
    challengeId: string,
    challenge: string,
    userId?: string,
    operation: PasskeyChallengeRequest['operation'] = 'default',
  ): Promise<void> {
    const data = JSON.stringify({challenge, userId, operation: operation || 'default'});
    await this.redis.setex(`${CHALLENGE_PREFIX}${challengeId}`, CHALLENGE_TTL_SECONDS, data);
  }

  /**
   * Retrieve and delete a challenge from Redis (one-time use)
   */
  private async consumeChallenge(
    challengeId: string,
  ): Promise<{challenge: string; userId?: string; operation?: PasskeyChallengeRequest['operation']} | null> {
    const key = `${CHALLENGE_PREFIX}${challengeId}`;
    const data = await this.redis.get(key);
    if (!data) return null;

    await this.redis.del(key);
    return JSON.parse(data);
  }

  /**
   * Generate a challenge for passkey registration or authentication
   */
  async generateChallenge(
    userId?: string,
    type: 'register' | 'authenticate' = 'register',
    usernameOrEmail?: string,
    operation: PasskeyChallengeRequest['operation'] = 'default',
  ): Promise<PasskeyChallengeResponse> {
    let targetUserId = userId;
    if (!targetUserId && type === 'authenticate' && usernameOrEmail) {
      const normalizedLogin = String(usernameOrEmail).trim().toLowerCase();
      if (normalizedLogin) {
        const matchedUser =
          (await this.userRepo.findByUsername(normalizedLogin)) || (await this.userRepo.findByEmail(normalizedLogin));
        targetUserId = matchedUser?._id;
      }
    }

    // Generate a random challenge
    const challengeBytes = crypto.randomBytes(32);
    const challenge = this.base64URLEncode(challengeBytes);

    // Store challenge in Redis with expiration (5 minutes)
    const challengeId = uuidv4();
    await this.storeChallenge(challengeId, challenge, targetUserId, operation || 'default');

    let credentialIds: string[] = [];
    let existingCredentialIds: string[] = [];
    if (targetUserId) {
      const credentials = await this.passkeyRepo.listByUserId(targetUserId);
      credentialIds = credentials.map((c) => c.credentialId);
      if (type === 'register') {
        existingCredentialIds = credentialIds;
      }
    }

    const rpId = this.rpId();
    const rpName = config.passkeyRpName || 'Kindredly';

    return {
      challenge: `${challengeId}:${challenge}`, // Include challenge ID for verification
      rpId,
      rpName,
      existingCredentialIds,
      credentialIds,
      timeout: 60000,
    };
  }

  /**
   * Verify and store a new passkey credential
   */
  async registerPasskey(
    userId: string,
    accountId: string,
    request: PasskeyRegisterRequest,
  ): Promise<{success: boolean; credential?: PasskeyCredential}> {
    try {
      const {credential, attestationObject, clientDataJSON, deviceName} = request;

      // Parse the challenge from the stored format
      const clientData = JSON.parse(Buffer.from(this.base64URLDecode(clientDataJSON)).toString('utf-8'));

      // The challenge in clientDataJSON is base64URL encoded by WebAuthn
      // Decode it to get the original "challengeId:challenge" string
      const decodedChallenge = Buffer.from(this.base64URLDecode(clientData.challenge)).toString('utf-8');

      // Verify challenge format and extract parts
      const challengeParts = this.extractChallengeId(decodedChallenge);
      if (!challengeParts) {
        logger.error('Invalid challenge format, decoded challenge:', decodedChallenge);
        throw new HttpException(400, 'Invalid challenge format');
      }

      const {challengeId, originalChallenge} = challengeParts;

      // Verify the challenge exists and hasn't expired
      const storedChallenge = await this.consumeChallenge(challengeId);
      if (!storedChallenge) {
        throw new HttpException(400, 'Challenge expired or invalid');
      }

      if (storedChallenge.challenge !== originalChallenge) {
        throw new HttpException(400, 'Challenge mismatch');
      }

      // The relying-party hash lives in the attestation's authenticator data, which is CBOR and not
      // parsed here. A passkey made for another site still can't sign in: every assertion's hash is
      // checked in authenticatePasskey.
      this.checkClientData(clientData, 'webauthn.create');

      // A credential with no public key can never have its assertions verified, so registering one
      // would create an account that cannot use the passkey it just set up.
      if (!credential.publicKey) {
        throw new HttpException(400, 'This browser did not provide a passkey public key');
      }

      // Check if credential already exists
      const existingCredential = await this.passkeyRepo.findByCredentialId(credential.credentialId);
      if (existingCredential) {
        throw new HttpException(400, 'This passkey is already registered');
      }

      // Store the credential
      const passkeyCredential = await this.passkeyRepo.create({
        _id: uuidv4(),
        userId,
        accountId,
        credentialId: credential.credentialId,
        publicKey: credential.publicKey,
        transports: credential.transports,
        prfSupported: credential.prfSupported,
        deviceName: deviceName || 'Unknown Device',
        signCount: 0,
      });

      logger.info(`Passkey registered for user ${userId}, PRF supported: ${credential.prfSupported}`);

      return {
        success: true,
        credential: this.sanitizeCredential(passkeyCredential),
      };
    } catch (error) {
      logger.error('Passkey registration failed:', error);
      if (error instanceof HttpException) throw error;
      throw new HttpException(500, 'Failed to register passkey');
    }
  }

  /**
   * Verify a passkey authentication assertion
   */
  async authenticatePasskey(
    request: PasskeyAuthenticateRequest,
    options: {
      expectedOperation?: PasskeyChallengeRequest['operation'];
      expectedUserId?: string;
    } = {},
  ): Promise<{success: boolean; userId?: string; verified: boolean}> {
    try {
      const {credentialId, signature, authenticatorData, clientDataJSON} = request;

      // Find the credential
      const credential = await this.passkeyRepo.findByCredentialId(credentialId);
      if (!credential) {
        return {success: false, verified: false};
      }

      // Parse client data
      const clientData = JSON.parse(Buffer.from(this.base64URLDecode(clientDataJSON)).toString('utf-8'));

      // The challenge in clientDataJSON is base64URL encoded by WebAuthn
      // Decode it to get the original challenge string (format: challengeId:challenge)
      const decodedChallenge = Buffer.from(this.base64URLDecode(clientData.challenge)).toString('utf-8');

      // Verify challenge format and extract parts
      const challengeParts = this.extractChallengeId(decodedChallenge);
      if (!challengeParts) {
        throw new HttpException(400, 'Invalid challenge format');
      }

      const {challengeId, originalChallenge} = challengeParts;

      // Verify the challenge
      const storedChallenge = await this.consumeChallenge(challengeId);
      if (!storedChallenge || storedChallenge.challenge !== originalChallenge) {
        throw new HttpException(400, 'Challenge expired or invalid');
      }

      const expectedOperation = options.expectedOperation || 'default';
      const storedOperation = storedChallenge.operation || 'default';
      if (storedOperation !== expectedOperation) {
        throw new HttpException(400, 'Challenge operation mismatch');
      }
      if (options.expectedUserId && storedChallenge.userId && storedChallenge.userId !== options.expectedUserId) {
        throw new HttpException(403, 'Passkey challenge user mismatch');
      }

      this.checkClientData(clientData, 'webauthn.get');
      const authDataBuffer = Buffer.from(this.base64URLDecode(authenticatorData));
      this.checkAuthenticatorData(authDataBuffer);

      // Verify the assertion signature against the public key captured at registration.
      //
      // Without this, holding a credentialId is enough to authenticate as its owner: the challenge
      // endpoint is unauthenticated and hands back the credentialIds for any username or email, so
      // a forged signature would have been accepted. The signature is the only part of a WebAuthn
      // assertion an attacker cannot produce.
      this.verifyAssertionSignature(credential, authDataBuffer, clientDataJSON, signature);

      // Parse authenticator data to get sign count
      const signCount = authDataBuffer.readUInt32BE(33); // Sign count is at bytes 33-36

      // Verify sign count to prevent replay attacks
      if (signCount <= credential.signCount && signCount !== 0) {
        logger.warn(`Possible credential cloning detected for credential ${credentialId}`);
        // In production, you might want to disable the credential here
      }

      // Update sign count
      await this.passkeyRepo.updateSignCount(credentialId, signCount);

      logger.info(`Passkey authentication successful for user ${credential.userId}`);

      if (options.expectedUserId && credential.userId !== options.expectedUserId) {
        throw new HttpException(403, 'Passkey credential does not belong to current user');
      }

      return {
        success: true,
        userId: credential.userId,
        verified: true,
      };
    } catch (error) {
      logger.error('Passkey authentication failed:', error);
      if (error instanceof HttpException) throw error;
      return {success: false, verified: false};
    }
  }

  /**
   * Login with passkey - verifies the passkey and returns a full auth response with token
   */
  async loginWithPasskey(
    request: PasskeyAuthenticateRequest,
    req?: {headers?: Record<string, unknown>},
  ): Promise<AuthResponse> {
    // First verify the passkey
    const authResult = await this.authenticatePasskey(request);

    if (!authResult.success || !authResult.verified || !authResult.userId) {
      throw new HttpException(401, 'Passkey authentication failed');
    }

    // Get the user
    const user = await this.userRepo.findById(authResult.userId);
    if (!user || user.deleted) {
      throw new HttpException(404, 'User not found');
    }
    // As the password sign-in does (SEC-16).
    if (user.disabled) {
      throw new HttpException(409, 'User account is locked');
    }

    // Create token
    const tokenData = _createToken(user, {renewable: canRenewSignIn(req)});

    // Get password and recovery key for client (if available)
    let passwordForClient = null;
    if (user.passwordCopy != null) {
      passwordForClient = decryptPassword(user.passwordCopy);
    }

    let recoveryKeyForClient = null;
    if (user.recoveryKey != null) {
      recoveryKeyForClient = decryptPassword(user.recoveryKey);
    }

    logger.info(`Passkey login successful for user ${user._id}`);

    return {
      success: true,
      user: removeSensitiveInfoFromUser(user),
      tokenData,
      passwordForClient,
      recoveryKeyForClient,
      message: 'Passkey login successful',
      statusCode: 200,
    };
  }

  /**
   * List passkeys for a user
   */
  async listPasskeys(userId: string): Promise<PasskeyCredential[]> {
    const credentials = await this.passkeyRepo.listByUserId(userId);
    return credentials.map((c) => this.sanitizeCredential(c));
  }

  /**
   * Delete a passkey
   */
  async deletePasskey(userId: string, credentialId: string): Promise<boolean> {
    const credential = await this.passkeyRepo.findByCredentialId(credentialId);
    if (!credential || credential.userId !== userId) {
      throw new HttpException(404, 'Passkey not found');
    }

    await this.passkeyRepo.disableByCredentialId(credentialId);
    await this.removeUnlockCopies(userId, credentialId);
    logger.info(`Passkey deleted for user ${userId}`);
    return true;
  }

  // Helper methods

  /**
   * A passkey's own unlock copies of the person's secret key go with it (UNL-6): their wrapping key
   * is named after the passkey (tset-sharedlib/passkey-unlock-keys). A shared copy from before
   * UNL-6 can't be traced to one passkey, so it stays.
   */
  private async removeUnlockCopies(userId: string, credentialId: string): Promise<void> {
    const tag = credentialTagFromDigest(crypto.createHash('sha256').update(credentialId).digest());
    const copyKeyIds = passkeyKeyIdsForCredential(userId, tag);
    const entries = await this.keyEntryRepo.listForUser(userId);
    for (const entry of entries) {
      if (entry._id && !entry.deletedAt && copyKeyIds.includes(entry.unwrappingKeyId as string)) {
        await this.keyEntryRepo.updateWithId(entry._id, {deletedAt: new Date()});
      }
    }
  }

  /** The relying party every ceremony is bound to: PASSKEY_RP_ID, else the server's hostname. */
  private rpId(): string {
    return config.passkeyRpId || this.extractRpId(config.serverHostname);
  }

  /**
   * clientDataJSON must name the ceremony and come from a page allowed to use our relying party:
   * https on the relying party's host or its www, our browser extension (passkeyExtensionOrigins),
   * or an origin in PASSKEY_ALLOWED_ORIGINS; plain http only on localhost. Browsers let every subdomain use the relying party, but a subdomain may
   * serve pages Kindredly does not write, so only these are trusted. Apple's native passkey API
   * reports https://<rpId>, so it passes too.
   */
  private checkClientData(clientData: any, type: 'webauthn.create' | 'webauthn.get'): void {
    if (clientData?.type !== type) {
      throw new HttpException(400, 'Passkey response is for a different step');
    }
    if (!this.originAllowed(String(clientData?.origin || ''))) {
      logger.warn(`Passkey origin refused: ${clientData?.origin} (relying party ${this.rpId()})`);
      throw new HttpException(400, 'Passkey came from a site that may not use it');
    }
  }

  private originAllowed(origin: string): boolean {
    let url: URL;
    try {
      url = new URL(origin);
    } catch {
      return false;
    }
    const allowed = [...config.passkeyExtensionOrigins, ...config.passkeyAllowedOrigins];
    if (allowed.some((entry) => this.sameOrigin(entry, url))) return true;
    const rpId = this.rpId().toLowerCase();
    const host = url.hostname.toLowerCase();
    if (host !== rpId && host !== `www.${rpId}`) return false;
    return url.protocol === 'https:' || (url.protocol === 'http:' && host === 'localhost');
  }

  private sameOrigin(allowed: string, url: URL): boolean {
    try {
      const key = this.originKey(new URL(allowed));
      return !!key && key === this.originKey(url);
    } catch {
      return false;
    }
  }

  /**
   * scheme://host[:port], lowercased. Node gives every non-web scheme (chrome-extension:,
   * moz-extension:) the origin "null", which would make any two of them equal, so those are built
   * from their parts. Null when there is no host to compare.
   */
  private originKey(url: URL): string | null {
    if (url.origin !== 'null') return url.origin.toLowerCase();
    return url.host ? `${url.protocol}//${url.host}`.toLowerCase() : null;
  }

  /**
   * Authenticator data starts with SHA-256 of the relying party id (32 bytes), then a flags byte.
   * The passkey must be ours, and the device must have checked the person (Face ID, fingerprint,
   * PIN): a passkey opens encrypted data, so presence alone isn't enough.
   */
  private checkAuthenticatorData(authData: Buffer): void {
    if (authData.length < 37) {
      throw new HttpException(400, 'Passkey response is incomplete');
    }
    const expectedRpIdHash = crypto.createHash('sha256').update(this.rpId()).digest();
    if (!crypto.timingSafeEqual(authData.subarray(0, 32), expectedRpIdHash)) {
      throw new HttpException(401, 'This passkey belongs to a different site');
    }
    const flags = authData[32];
    const userPresent = (flags & 0x01) !== 0;
    const userVerified = (flags & 0x04) !== 0;
    if (!userPresent || !userVerified) {
      throw new HttpException(401, 'The device did not confirm it was you');
    }
  }

  /**
   * Verify a WebAuthn assertion signature.
   *
   * The authenticator signs `authenticatorData || SHA-256(clientDataJSON)` with the private key
   * that never leaves the device. The matching public key was captured at registration via
   * `getPublicKey()`, which returns SPKI DER, so Node can verify it directly.
   *
   * Throws rather than returning a boolean: every failure here means the assertion did not come
   * from the registered authenticator, and no caller has a reason to continue.
   */
  private verifyAssertionSignature(
    credential: {credentialId: string; publicKey?: string},
    authDataBuffer: Buffer,
    clientDataJSON: string,
    signature: string,
  ): void {
    if (!credential.publicKey) {
      // Registered on a browser without getPublicKey() (pre-Safari 16.4 / pre-Firefox 119), so an
      // empty key was stored and there is nothing to check against. Reject: the user still has
      // password sign-in and can re-register the passkey.
      if (config.passkeyAllowUnverifiableCredentials) {
        logger.warn(`Passkey ${credential.credentialId} has no stored public key; allowed by config override`);
        return;
      }
      logger.error(`Passkey ${credential.credentialId} has no stored public key; cannot verify assertion`);
      throw new HttpException(401, 'This passkey must be registered again before it can be used to sign in');
    }

    const signedData = Buffer.concat([
      authDataBuffer,
      crypto.createHash('sha256').update(this.base64URLDecode(clientDataJSON)).digest(),
    ]);

    let verified = false;
    try {
      const keyObject = crypto.createPublicKey({
        key: this.base64URLDecode(credential.publicKey),
        format: 'der',
        type: 'spki',
      });
      const signatureBuffer = this.base64URLDecode(signature);

      if (keyObject.asymmetricKeyType === 'ed25519') {
        // Ed25519 hashes internally, so the digest algorithm must be null.
        verified = crypto.verify(null, signedData, keyObject, signatureBuffer);
      } else if (keyObject.asymmetricKeyType === 'rsa') {
        verified = crypto.verify(
          'sha256',
          signedData,
          {key: keyObject, padding: crypto.constants.RSA_PKCS1_PADDING},
          signatureBuffer,
        );
      } else {
        // ES256 and friends: DER-encoded ECDSA over SHA-256.
        verified = crypto.verify('sha256', signedData, keyObject, signatureBuffer);
      }
    } catch (e) {
      logger.error(`Passkey signature verification errored for credential ${credential.credentialId}:`, e);
      verified = false;
    }

    if (!verified) {
      logger.warn(`Passkey signature verification failed for credential ${credential.credentialId}`);
      throw new HttpException(401, 'Passkey verification failed');
    }
  }

  private base64URLEncode(buffer: Buffer): string {
    return buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  private base64URLDecode(str: string): Buffer {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) {
      str += '=';
    }
    return Buffer.from(str, 'base64');
  }

  private extractRpId(hostname: string): string {
    // Extract domain from URL
    try {
      const url = new URL(hostname);
      return url.hostname;
    } catch {
      return hostname;
    }
  }

  private extractChallengeId(challenge: string): {challengeId: string; originalChallenge: string} | null {
    const parts = challenge.split(':');
    if (parts.length !== 2) {
      return null;
    }
    return {
      challengeId: parts[0],
      originalChallenge: parts[1],
    };
  }

  private sanitizeCredential(credential: any): PasskeyCredential {
    return {
      credentialId: credential.credentialId,
      publicKey: credential.publicKey,
      userId: credential.userId,
      createdAt: credential.createdAt?.toISOString() || new Date().toISOString(),
      transports: credential.transports,
      prfSupported: credential.prfSupported,
      deviceName: credential.deviceName,
    };
  }
}

export default PasskeyService;
