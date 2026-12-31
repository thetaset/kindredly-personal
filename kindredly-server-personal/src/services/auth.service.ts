import {config} from '@/config';
import {BoxAdminService, isSelfHosted} from '@/services/box_admin.service';
import {AccountRepo} from '@/db/account.repo';
import {UserRepo} from '@/db/user.repo';
import {RefStateRepo} from '@/db/ref_state.repo';
import User from 'tset-sharedlib/schemas/public/User';
import {buildAccountPlanUpdate, getDetailsByAccountType} from '@/defaults/products_and_plans';
import {CreateUserDto} from '@dtos/users.dto';
import {HttpException} from '@exceptions/HttpException';
import type {DataStoredInToken} from '@/interfaces/auth.interface';
import {TokenData, type RemoveRecoveryKeyFromServerRequest} from 'tset-sharedlib/api/api-types';
import {isEmpty} from '@/utils/crypto_util';
import {checkPinpass, pinWaitMessage} from '@/utils/pin_attempts';
import {storedSecretMatches} from '@/utils/stored_password';
import {secretForStorage} from '@/services/stored_secret.service';
import {Request} from 'express';
import {v4 as uuidv4} from 'uuid';
import {sendEmail} from '../utils/email_utils';
import FriendService from './friend.service';
import {SessionService} from './session.service';
import ItemService from './item.service';
import NotificationService from './notification.service';
import EventAuditService from './record_event.service';
import {RequestContext} from '../base/request_context';
import {checkDisplayedName, checkUserName, DEFAULT_OPTIONS} from '@/utils/user.utils';
import {MAIN_EMAIL_TEMPLATE} from '@/templates/email.templates';
import UserService from './user.service';
import VerificationService from './verification.service';
import {EventRecordName, EventRecordType, NotificationType} from '@/typing/enum_strings';
import {
  ERROR_MESSAGE,
  RECOVER_ACCOUNT_ACCESS_MSG,
  RESET_PASSWORD_MSG,
  THANK_YOU_FOR_JOINING_MSG,
  WELCOME_TITLE_MESSAGE,
} from '@/defaults/message_templates';
import {AccountType, ClientInfoView, LoginType, UserType, VerificationType} from 'tset-sharedlib/shared.types';
import {USER_NOT_FOUND_MESSAGE} from 'tset-sharedlib/sign-in-errors';
import ClientInfoService from './client_info.service';

import {generateUsernameAndDisplayedName} from '@/utils/user.utils';
import {UserAuthInfo} from '@/utils/auth_utils';

import {decryptPassword, encryptPassword} from '@/utils/crypto_util';
import {
  _createCompanionToken,
  _createTempToken,
  _createToken,
  canRenewSignIn,
  isChildSignIn,
  isTemporaryToken,
} from '@/utils/auth_utils';
import {UserOptions} from '@/typing/usertypes';
import {logger} from '@/utils/logger';
import AuthValidatorService from './_interfaces/auth_validator.service';
import {inject, injectable} from 'inversify';
import {TYPES} from '@/types';
import {container} from '@/inversify.config';
import PasskeyService from './passkey.service';
import {recordSecurityEvent, SECURITY_EVENT_TYPES} from '@/services/security_event.service';

export interface ApplePostData {
  id_token: string;
  state: string;
  code: string;
  error: string;
}

/**
 * The version of the Terms and Privacy Policy that the sign-up line refers to: the date either last
 * changed. Change it whenever one of them does (EUP-6, EUP-7), so each account's acceptance names
 * the text it accepted.
 */
export const SIGNUP_TERMS_VERSION = '2026-10-23';

/**
 * The acceptance a new user record carries. Someone signing themselves up (nobody is signed in yet)
 * saw the sign-up line: creating an account confirms an adult who accepts the Terms and Privacy
 * Policy (EUP-10, decision 9). A child an admin creates did not, so carries none.
 */
export function signupAcceptance(currentUserId: string | null | undefined, now: Date) {
  if (currentUserId != null) return {};
  return {userInfo: {termsAccepted: {at: now.toISOString(), version: SIGNUP_TERMS_VERSION}}};
}

@injectable()
class AuthService {
  constructor(@inject(TYPES.AuthValidatorService) private authValidatorService: AuthValidatorService) {}

  private users = new UserRepo();
  private accounts = new AccountRepo();
  private refStates = new RefStateRepo();
  private auditService = new EventAuditService();
  private notificationsService = container.resolve(NotificationService);
  private verificationService = new VerificationService();
  private userService = new UserService();
  private friendService = new FriendService();
  private itemService = new ItemService();
  private clientInfoService = new ClientInfoService();
  private passkeyService = new PasskeyService();

  private logRecoveryEmailForDev(params: {
    flow: 'account-recovery' | 'password-reset';
    email: string;
    verificationCode: string;
    subject: string;
    body: string;
  }) {
    if (config.nodeEnv !== 'development') {
      return;
    }

    logger.info(
      [
        '[AUTH RECOVERY EMAIL][DEV ONLY]',
        `flow=${params.flow}`,
        `email=${params.email}`,
        `verificationCode=${params.verificationCode}`,
        `subject=${params.subject}`,
        `body=${params.body}`,
      ].join('\n'),
    );
  }

  // ROUTE-METHOD
  public async registerAndSignin(userData: CreateUserDto, req: Request): Promise<UserAuthInfo> {
    userData.loginType = userData.loginType || LoginType.internal;
    userData.type = userData.type || UserType.admin;

    const verificationCode = userData?.inviteVerification?.code;
    let accountId = null;

    //verify invite if exists
    if (verificationCode) {
      const inviteInfo = await this.verificationService.getFamilyInviteInfo(verificationCode);
      accountId = inviteInfo?.accountId;
      if (!accountId) {
        throw new Error('Invalid Invite');
      }
    }

    // HAT-1022: once a self-hosted server is set up, a new family needs a sign-up link from the
    // person who set it up. Joining an existing family (an invite code above) needs none.
    const box = BoxAdminService.instance;
    const boxSignupCode: string | null = (userData.refData as any)?.boxSignupCode ?? null;
    const boxHasOwner = isSelfHosted() && !verificationCode && !!(await box.ownerUserId());
    if (boxHasOwner && !(await box.signupCodeValid(boxSignupCode))) {
      throw new HttpException(
        403,
        'This server takes new families only with a sign-up link from the person who set it up.',
      );
    }

    await this.authValidatorService.validateUserCredentialsForRegistration(userData);

    await this._checkEmailExists(userData.email);
    await this._checkProviderIdFree(userData);

    let user: User = null;

    if (!!accountId) {
      logger.info('Creating User for existing account', userData.email);
      user = await this._createUser(new RequestContext({accountId}), userData);
    } else {
      user = await this._createAccount(userData);
    }

    if (!user) {
      throw new HttpException(400, 'Failed to create account');
    }

    if (isSelfHosted()) {
      // The first family on a self-hosted server is the person who set it up.
      if (boxHasOwner && boxSignupCode) await box.useSignupCode(boxSignupCode);
      else if (!verificationCode && !(await box.ownerUserId())) await box.recordOwner(user._id);
    }

    try {
      if (verificationCode) {
        await this.verificationService._invalidateVerification(verificationCode);
      }
    } catch (e) {}

    return this._getSuccessfulUserAuthInfo(user, userData.clientInfoData, req);
  }

  private async _checkEmailExists(email: string) {
    if (!email) {
      return;
    }
    const user = await this.users.findByEmail(email);

    if (!!user) {
      console.log('Sign-up refused: an account already has this email');
      // Any account holding this email, whatever it signs in with -- an email account, Google or Apple.
      throw new HttpException(400, 'An account with this email already exists. Sign in instead.');
    }
  }

  /**
   * One Google or Apple account signs in one person (SEC-45). The email check above misses someone
   * whose address at Google changed. Here, before a new family's account row is written.
   */
  private async _checkProviderIdFree(userData: CreateUserDto) {
    if (!userData.loginId) return;
    const user = await this.users.findByLoginId(userData.loginId, userData.loginType);
    if (user) {
      const provider = userData.loginType == LoginType.apple ? 'Apple' : 'Google';
      throw new HttpException(400, `This ${provider} account already has a Kindredly account. Sign in instead.`);
    }
  }

  /**
   * Sign-up looks for a family invite sent to the email being registered, so someone who signs
   * up without the invite link still finds the family that invited them (HAT-537).
   *
   * A Google or Apple email the provider verified gets the invite itself. Any other has not been
   * shown to be theirs: anyone can type any address, and a provider may hold an unverified one
   * (SEC-26). So it learns only that an invite exists, and the invite is emailed to that address again.
   */
  // ROUTE-METHOD
  async findFamilyInviteForSignup(
    userData: CreateUserDto,
  ): Promise<{invited: boolean; code?: string; inviterName?: string; inviterEmail?: string; emailed?: boolean}> {
    const viaProvider = userData.loginType == LoginType.google || userData.loginType == LoginType.apple;
    let email = userData.email;
    let emailIsChecked = false;
    if (viaProvider) {
      // Fills in the provider's own email; throws on a credential that does not verify.
      const checked = {...userData} as CreateUserDto;
      await this.authValidatorService.validateUserCredentialsForRegistration(checked);
      email = checked.email;
      emailIsChecked = checked.emailVerified === true;
      if (!emailIsChecked) logger.info('[signup] provider email is not verified; the invite is emailed instead');
    }
    if (!email) {
      return {invited: false};
    }

    const invite = await this.verificationService._findPendingFamilyInviteForEmail(email);
    const family = invite?.data?.accountId ? await this.accounts.findById(invite.data.accountId) : null;
    if (!invite || !family || family.deleted) {
      return {invited: false};
    }

    if (emailIsChecked) {
      return {
        invited: true,
        code: invite._id,
        inviterName: invite.data.inviterName,
        inviterEmail: invite.data.inviterEmail,
      };
    }
    await this._emailFamilyInviteAgain(invite);
    return {invited: true, emailed: true};
  }

  /** At most once every 10 minutes per invite, counted from when it was sent, so typing an
   * address into sign-up cannot be used to flood its inbox. */
  private async _emailFamilyInviteAgain(invite: {
    _id?: string;
    createdAt?: Date | null;
    data?: Record<string, any> | null;
  }) {
    const data = invite.data || {};
    const lastSentAt = new Date(data.resentAt || invite.createdAt || 0).getTime();
    if (Date.now() - lastSentAt < 10 * 60 * 1000) {
      return;
    }
    const inviter = data.userId ? await this.users.findById(data.userId) : null;
    if (!inviter) {
      return;
    }
    await this.verificationService._updateVerificationData(invite._id, {...data, resentAt: new Date().toISOString()});
    await this.notificationsService.notifyOfInvitation(data.email, data.inviterName, inviter, invite._id, data.message);
  }

  public async _createAccount(userData: CreateUserDto): Promise<User> {
    if (isEmpty(userData)) throw new HttpException(400, 'userData is empty');

    if (
      (userData.loginType == LoginType.internal || !!userData.username) &&
      (await this.userService._checkUsernameExists(userData.username))
    ) {
      throw new Error(ERROR_MESSAGE.USERNAME_TAKEN);
    }
    // `_checkEmailExists('')` answers true, which turns "no email" into "email taken". On a
    // personal server an email is optional (HAT-1027), so only a real one is checked there.
    const emailRequired = userData.loginType == LoginType.internal && !config.privateServer;
    if ((emailRequired || !!userData.email) && (await this.userService._checkEmailExists(userData.email))) {
      throw new Error(ERROR_MESSAGE.EMAIL_TAKEN);
    }

    const nowSt = new Date();
    const standardPlanUpdate = buildAccountPlanUpdate(AccountType.standard);

    const accountId = 'ac_' + uuidv4();
    await this.accounts.create({
      _id: accountId,
      options: {},
      createdAt: nowSt,
      updatedAt: nowSt,
      collectionCount: 0,
      userCount: 0,
      ...standardPlanUpdate,
    });

    const createdUser = await this._createUser(new RequestContext({accountId}), userData);

    const userId = createdUser._id;
    this.notificationsService.addUserNotification(
      RequestContext.instanceForSystem(),
      NotificationType.WELCOME_USER,
      userId,
      accountId,
      userId,
      {
        title: WELCOME_TITLE_MESSAGE,
        message: THANK_YOU_FOR_JOINING_MSG(config),
      },
    );

    this.auditService.recordEvent({
      eventName: EventRecordName.CREATE_ACCOUNT,
      eventType: EventRecordType.EXPLICIT,
      eventInfo: {},
      accountId,
      userId,
    });

    return createdUser;
  }

  // ROUTE-METHOD
  public async signin(userData: CreateUserDto, req: Request): Promise<UserAuthInfo> {
    if (isEmpty(userData)) throw new HttpException(400, 'userData is empty');

    userData.loginType = userData.loginType || LoginType.internal;

    // Verify and find user for each login type
    const {user, verified} = await this.authValidatorService.validateUserCredentials(userData, req);

    // Failed logins were previously thrown away entirely — no counter, no record, nothing
    // to distinguish one forgetful parent from a credential-stuffing run. The reason is
    // kept separate from the client-facing message so the ledger can tell "no such user"
    // (enumeration probing) apart from "wrong password" (guessing).
    const recordFailure = (reason: string, userId?: string) =>
      recordSecurityEvent({
        eventType: SECURITY_EVENT_TYPES.AUTH_LOGIN_FAILED,
        severity: 'warn',
        ip: req?.ip,
        route: '/auth/signin',
        actorUserId: userId || null,
        detail: {reason, loginType: userData.loginType},
      });

    if (!user || user.deleted) {
      recordFailure('user_not_found');
      throw new HttpException(409, USER_NOT_FOUND_MESSAGE);
    } else if (user.disabled) {
      recordFailure('account_locked', user._id);
      throw new HttpException(409, 'User account is locked');
    } else if (!verified) {
      recordFailure('bad_credentials', user._id);
      throw new HttpException(409, `Login failed`);
    }

    return this._getSuccessfulUserAuthInfo(user, userData.clientInfoData, req);
  }

  /** The user a Companion was last linked for, as Kindredly recorded it, by its device id (CMP-65). */
  public async linkedChildOf(deviceId: string): Promise<string | undefined> {
    const link = await this.refStates.findLatestBySubKey({
      refType: 'device-guard',
      refId: 'companion',
      ownerType: 'user',
      stateKey: 'provisioning',
      stateSubKey: String(deviceId),
    });
    return link?.ownerId || undefined;
  }

  /**
   * A parent's username or email and PIN or password, checked for the desktop Companion.
   *
   * With `childUserId`, also that this admin is in the child's family (same account). The block
   * screen's "Ask in person" sends it (HAT-177): without it any Kindredly admin, from any family,
   * could unlock an app on someone else's child's computer. With `deviceId` and no child, from a
   * Companion that cannot read its own link record (CMP-65), the family of the child that computer
   * was last linked for. Neither: any admin, for an unlinked computer.
   */
  public async verifyDesktopCompanionAdmin(
    usernameOrEmail: string,
    pinpass: string,
    childUserId?: string,
    deviceId?: string,
  ): Promise<User> {
    const normalizedUsername = String(usernameOrEmail || '')
      .trim()
      .toLowerCase();
    if (!normalizedUsername) {
      throw new HttpException(400, 'Username is required');
    }
    if (!pinpass) {
      throw new HttpException(400, 'PIN or password is required');
    }

    let user = await this.users.findByUsername(normalizedUsername);
    if (!user) {
      user = await this.users.findByEmail(normalizedUsername);
    }
    if (!user || user.deleted) {
      throw new HttpException(409, 'Login failed');
    }
    if (user.type !== UserType.admin) {
      throw new HttpException(403, 'Only admins can approve this');
    }

    const pinpassCheck = await checkPinpass(user, pinpass);
    if (!pinpassCheck.ok) {
      throw new HttpException(
        409,
        pinpassCheck.waitSec > 0 ? pinWaitMessage(pinpassCheck.waitSec) : 'Incorrect PIN or password',
      );
    }

    let familyChildId = childUserId;
    if (!familyChildId && deviceId) {
      familyChildId = await this.linkedChildOf(deviceId);
      if (!familyChildId) {
        throw new HttpException(403, 'Not a parent in this family');
      }
    }

    if (familyChildId) {
      const child = await this.users.findById(String(familyChildId));
      if (!child || child.deleted || !child.accountId || String(child.accountId) !== String(user.accountId)) {
        throw new HttpException(403, 'Not a parent in this family');
      }
    }

    return user;
  }
  // ROUTE-METHOD
  async createAccountUser(ctx: RequestContext, userData: CreateUserDto) {
    // A member an admin adds signs in with a username. No Google or Apple check runs here, so a sent
    // id is only a claim: with it, that person's next sign-in opened this account (SEC-45).
    userData.loginType = LoginType.internal;
    userData.loginId = undefined;

    userData.username = userData.username.toLowerCase();
    checkUserName(userData.username);

    if (userData.displayedName) {
      userData.displayedName = userData.displayedName.trim();

      if (userData.displayedName.length > 1) checkDisplayedName(userData.displayedName);
    }

    return this._createUser(ctx, userData);
  }

  async _createUser(ctx: RequestContext, userData: CreateUserDto): Promise<User> {
    if (ctx.currentUserId && !(await ctx.isAdmin())) {
      throw new Error('Only admin can create users');
    }

    let {username, email, password, loginType, loginId, otherSettings, displayedName} = userData;
    const account = await ctx.getAccount();
    let userType = userData.type || UserType.admin;

    // Check if we have reached the max number of users for this account
    const accountLimits = await getDetailsByAccountType(account.accountType);
    const users = await this.users.listByAccountId(ctx.accountId);
    const userCount = users.length;

    const maxUsers = accountLimits?.maxUsers;
    if (userCount >= maxUsers) {
      throw Error(
        `The maximum number (${maxUsers}) of users has joined this account. Please upgrade your account to add more users.`,
      );
    }

    if (userData.username && (await this.userService._checkUsernameExists(userData.username))) {
      throw new Error(ERROR_MESSAGE.USERNAME_TAKEN);
    } else if (!userData.username) {
      ({username, displayedName} = await this._generateUniqueUsername());
    }

    if (!!userData.email && (await this.userService._checkEmailExists(userData.email))) {
      throw new Error(ERROR_MESSAGE.EMAIL_TAKEN);
    }

    // setup default options
    const options: UserOptions = {...DEFAULT_OPTIONS};
    let plugins = [];
    let dob = null;

    if (!!otherSettings?.['birthYear']) {
      dob = {
        y: otherSettings['birthYear'],
        m: otherSettings['birthMonth'] || 12,
      };
    }

    // Set some defaults for restricted users
    if (userData.type == UserType.restricted) {
      options.whitelistingEnabled = true;
      options.contentFilteringEnabled = true;
      options.logActivity = true;
      plugins = ['default-youtube-no-distractions'];
    }

    //encrypt password copy if requested to be stored
    // D5. On /auth/register no account exists yet so the policy cannot apply; it bites on
    // /auth/createUser, the guardian-adds-a-member path. Adding the member still succeeds.
    let passwordCopy = undefined;
    if (userData.serverCopyOfPassword && !(await this.serverKeyStorageBlocked(ctx))) {
      passwordCopy = encryptPassword(userData.serverCopyOfPassword);
    }

    const nowSt = new Date();
    const userId = 'u_' + uuidv4();

    let assignedLoginType = loginType || LoginType.internal;

    const newUser = await this.users.create({
      _id: userId,
      accountId: ctx.accountId,
      username: username,
      displayedName,
      email: email,
      password: password ? await secretForStorage(userId, 'password', password) : null,
      passwordCopy: passwordCopy,
      type: userType,
      loginType: assignedLoginType,
      loginId: loginId,
      userData: userData ? userData.additionalInfo : null,
      ...signupAcceptance(ctx.currentUserId, nowSt),
      dob: dob == null ? undefined : dob,
      options: options,
      updatedAt: nowSt,
      createdAt: nowSt,
      canPublishPublicly: false,
      // Only an email Google or Apple verified (SEC-26).
      verified: assignedLoginType != LoginType.internal && userData?.emailVerified === true,
      plugins: plugins,
      deleted: false,
      disabled: false,
    });

    this.auditService.recordEvent({
      eventName: EventRecordName.CREATE_USER,
      eventType: EventRecordType.EXPLICIT,
      accountId: ctx.accountId,
      userId,
    });

    if (ctx.currentUserId == null) {
      ctx.currentUserId = userId;
    }
    ctx.cacheUser(newUser);

    let sharedCollectionResult: {collectionId: string; created: boolean} | null = null;
    try {
      // No Quickbar collection: the Quickbar is deprecated and Pinned replaces it (HAT-324).
      sharedCollectionResult = await this.itemService._createDefaultSharedCollection(ctx, userId);
    } catch (e) {
      console.error('Error creating default collections', e);
    }

    if (sharedCollectionResult) {
      try {
        await this._pinSharedCollectionToHome(ctx, userId, sharedCollectionResult);
      } catch (e) {
        console.error('Error pinning shared collection to home', e);
      }
    }

    // Every unverified address gets the link, a Google or Apple one included (SEC-26).
    if (!newUser.verified && !!newUser.email) {
      await this.userService.sendEmailVerification(ctx, newUser._id);
    }

    await this.notificationsService.sendUserJoinNotification(ctx, newUser, users);

    await this.friendService.checkFriendRequestsForNewAccount(ctx, userId, ctx.accountId, email, !!newUser.verified);

    return newUser;
  }

  // Pin the family shared collection to the relevant members' home screens.
  // When the collection was just created, pin it for both the owner (current user)
  // and the new member; otherwise only the newly added member needs it.
  // Merge-based so existing pins (and manual unpins) are preserved; per-member errors
  // are non-fatal so they never block user creation.
  private async _pinSharedCollectionToHome(
    ctx: RequestContext,
    newUserId: string,
    shared: {collectionId: string; created: boolean},
  ) {
    const memberIds = shared.created ? [ctx.currentUserId, newUserId] : [newUserId];
    const uniqueMemberIds = [...new Set(memberIds.filter(Boolean))];

    for (const memberId of uniqueMemberIds) {
      try {
        const prefs = await this.userService.getUserPrefs(ctx, memberId, ['pinnedToHome']);
        const current = Array.isArray(prefs?.pinnedToHome) ? (prefs.pinnedToHome as string[]) : [];
        if (current.includes(shared.collectionId)) {
          continue;
        }
        await this.userService.updateUserPrefs(ctx, memberId, {
          pinnedToHome: [...current, shared.collectionId],
        });
      } catch (e) {
        console.error('Error pinning shared collection for member', memberId, e);
      }
    }
  }

  public async generateUniqueUsername(ctx: RequestContext) {
    return this._generateUniqueUsername();
  }

  private async _generateUniqueUsername() {
    let newNameInfo = generateUsernameAndDisplayedName();
    let usernameFound = false;
    for (let i = 0; i < 20; i++) {
      if (await this.userService._checkUsernameExists(newNameInfo.username)) {
        newNameInfo = generateUsernameAndDisplayedName();
      } else {
        usernameFound = true;
        break;
      }
    }

    // gen uuid if we can't find a unique username
    if (!usernameFound) {
      newNameInfo.username = 'u_' + uuidv4().replace(/-/g, '');
      newNameInfo.displayedName = 'User ' + newNameInfo.username.slice(2, 4);
    }

    return newNameInfo;
  }

  // ROUTE-METHOD
  async updatePassword(ctx: RequestContext, userId: string, rawPassword: string, passwordCopy: string | null) {
    await ctx.verifySelfOrAdminOverUser(userId);

    // D5. Changing your password must keep working under the policy; keeping a copy of it
    // must not. Without this the policy is bypassed by simply setting a password again.
    const effectiveCopy = (await this.serverKeyStorageBlocked(ctx)) ? null : passwordCopy;

    await this.users.updateWithId(userId, {
      password: await secretForStorage(userId, 'password', rawPassword),
      passwordCopy: encryptPassword(effectiveCopy),
    });

    // A guardian setting or changing a child's password leaves the child's devices signed in
    // (SEC-7, founder 2026-11-30): each would otherwise need a parent to sign in on it. Sign out
    // everywhere, on the child's Signed-in sessions page, ends them on purpose.
    if (ctx.authUserId !== userId && isChildSignIn(await ctx.getUserById(userId))) return;

    // Kill outstanding tokens for this user. When changing your own password,
    // the session making the change stays signed in.
    const currentSessionId = ctx.request?.authInfo?.sessionId;
    const exceptSessionId = ctx.authUserId === userId ? currentSessionId : undefined;
    await SessionService.instance.revokeAllForUser(userId, 'password_changed', exceptSessionId);
  }

  // ROUTE-METHOD
  async checkPassword(ctx: RequestContext, targetUserId: string, password: string) {
    await ctx.verifySelfOrAdminOverUser(targetUserId);
    const user = await ctx.getUserById(targetUserId);
    return !!user.password && (await storedSecretMatches(user.password, password));
  }

  // ROUTE-METHOD
  // The signed-in person's own PIN (HAT-403): the iPhone app asks for it when it opens on a
  // parent. Only their own, so it cannot be used to test anyone else's.
  async checkPin(ctx: RequestContext, pin: string) {
    if (!pin) return false;
    const user = await ctx.getCurrentUser();
    return !!user?.pin && (await storedSecretMatches(user.pin, pin));
  }

  // ROUTE-METHOD
  async showStoredPassword(ctx: RequestContext, targetUserId: string) {
    await ctx.verifySelfOrAdminOverUser(targetUserId);
    const user = await ctx.getUserById(targetUserId);

    if (user.passwordCopy != null) {
      return decryptPassword(user.passwordCopy);
    } else {
      return null;
    }
  }

  // ROUTE-METHOD
  // async setStoredPassword(
  //   ctx: RequestContext,
  //   targetUserId: string,
  //   password: string,
  //   passwordCopy: string
  // ) {
  //   await ctx.verifySelfOrAdminOverUser(targetUserId);
  //   const user = await ctx.getUserById(targetUserId);

  //   if (user.password != hashString(password) || passwordCopy == null) {
  //     throw new Error("Invalid password or password copy.");
  //   }

  //   await this.users.updateWithId(targetUserId, {
  //     passwordCopy: encryptPassword(passwordCopy),
  //   });
  // }

  /**
   * D5. True when this family has turned off server-side key storage. Read from the
   * account rather than trusted from the request, so the guarantee holds against any
   * client -- including curl.
   */
  private async serverKeyStorageBlocked(ctx: RequestContext) {
    const account = await ctx.getAccount();
    return account?.sysOptions?.noServerKeyStorage === true;
  }

  // ROUTE-METHOD
  async saveRecoveryKeyOnServer(ctx: RequestContext, targetUserId: string, recoveryKey: string) {
    await ctx.verifySelfOrAdminOverUser(targetUserId);

    // Storing escrow is the entire purpose of this call, so under the policy it fails
    // loudly. The two sites below only carry escrow as a side effect of a larger, still
    // legitimate operation, so they drop the copy instead of failing the operation.
    if (await this.serverKeyStorageBlocked(ctx)) {
      throw new HttpException(403, 'This family has turned off Kindredly key storage.');
    }

    await this.users.updateWithId(targetUserId, {
      recoveryKey: encryptPassword(recoveryKey),
    });
  }

  // ROUTE-METHOD
  async removeRecoveryKeyFromServer(
    ctx: RequestContext,
    targetUserId: string,
    request: RemoveRecoveryKeyFromServerRequest,
  ) {
    if (!ctx.currentUserId) {
      throw new HttpException(403, 'Sign in to change recovery settings.');
    }

    const actingForSelf = targetUserId === ctx.currentUserId;

    if (!actingForSelf) {
      // Closes the asymmetry: saveRecoveryKeyOnServer takes verifySelfOrAdminOverUser, so a
      // guardian could create escrow for a child and then nobody could remove it -- a child
      // who only ever switches in by PIN cannot reach this screen themselves.
      //
      // verifyAdminOverUser is the right shape rather than verifySelfOrAdminOverUser: it
      // additionally refuses when the target is an admin, so this never becomes one guardian
      // stripping another guardian's recovery. An adult removes their own.
      await ctx.verifyAdminOverUser(targetUserId, 'Only a guardian can turn this off, and only for a child.');
    }

    const user = await ctx.getUserById(targetUserId);
    const targetPasskeys = await this.passkeyService.listPasskeys(targetUserId);

    // Whether anyone is stranded is a question about the TARGET -- they are the one who has
    // to get back in afterwards.
    //
    // A password, specifically, and not "password or passkey" as this used to read. A
    // passkey is a genuine unlock method but not a universal one: our Android app hosts its
    // own WebViews and has no WebAuthn at all, so a passkey-only account cannot get in
    // there. Removing our copy without a password is how somebody loses their library.
    // Same rule the signup screen enforces, so the two surfaces cannot disagree.
    if (!user.password) {
      throw new HttpException(400, 'Set an encryption password before turning off Kindredly recovery.');
    }

    // Verification proves the ACTING user. A guardian cannot produce a child's passkey, and
    // should not have to type a child's password to act on their behalf.
    const actingUser = actingForSelf ? user : await ctx.getCurrentUser();
    const actingPasskeys = actingForSelf ? targetPasskeys : await this.passkeyService.listPasskeys(ctx.currentUserId);

    if (!actingUser?.password && actingPasskeys.length === 0) {
      throw new HttpException(400, 'Add a password or passkey to your own account before turning this off.');
    }

    if (request.method === 'password') {
      if (
        !actingUser?.password ||
        !request.password ||
        !(await storedSecretMatches(actingUser.password, request.password))
      ) {
        throw new HttpException(401, 'Verification failed.');
      }
    } else if (request.method === 'passkey') {
      if (actingPasskeys.length === 0 || !request.passkey) {
        throw new HttpException(401, 'Verification failed.');
      }

      const authResult = await this.passkeyService.authenticatePasskey(request.passkey, {
        expectedOperation: 'remove-recovery-key',
        expectedUserId: ctx.currentUserId,
      });

      if (!authResult.success || !authResult.verified || authResult.userId !== ctx.currentUserId) {
        throw new HttpException(401, 'Verification failed.');
      }
    } else {
      throw new HttpException(400, 'Verification method is required.');
    }

    // KEY-3 step 1: clear passwordCopy as well. recoveryKey alone was never the whole story
    // -- passwordCopy is what getUserForSignin hands back as passwordForClient, so leaving it
    // made "Kindredly recovery is off" untrue. It is also the second thing the family policy
    // (D5) counts, so a member could not clear their own block without it.
    //
    // Verified safe on 2026-08-27: zero live users have a passwordCopy (the only 4 rows in the
    // dev database belong to deleted accounts), so nothing depends on it today. Rotation --
    // KEY-3 step 3 -- is still open: this stops future use, it does not undo that we held it.
    await this.users.updateWithId(targetUserId, {recoveryKey: null, passwordCopy: null});
  }

  // ROUTE-METHOD
  async forceResetPassword(ctx: RequestContext, targetUserId: string) {
    await ctx.verifySelfOrAdmin(targetUserId);

    await this.users.updateWithId(targetUserId, {
      password: null,
      passwordCopy: null,
    });

    await SessionService.instance.revokeAllForUser(targetUserId, 'password_reset');
  }

  // ROUTE-METHOD
  async updatePIN(ctx: RequestContext, targetUserId: string, rawPin: string) {
    await ctx.verifySelfOrAdmin(targetUserId);
    await this.users.updateWithId(targetUserId, {pin: await secretForStorage(targetUserId, 'pin', rawPin)});
  }

  // ROUTE-METHOD
  async resetPasswordRequest(uEmail: string) {
    const login = String(uEmail || '').trim();
    if (!login) {
      throw Error('Username or email is required.');
    }

    let user = null;
    if (login.includes('@')) {
      console.log('Getting user by email');
      user = await this.userService.getUserByEmail(login);
    } else {
      console.log('Getting user by username');
      user = await this.userService.getUserByUsername(login);
    }

    if (user) {
      if (!user.email || !user.email.includes('@')) {
        throw Error('User does not have a valid email.  Please contact Kindredly support.');
      }

      if (user.loginType != LoginType.internal) {
        throw Error('This user uses an external login and cannot have reset their password through Kindredly.');
      }

      const hasServerRecoveryMaterial = !!user.recoveryKey || !!user.passwordCopy;
      if (!hasServerRecoveryMaterial) {
        const verification = await this.verificationService._addVerification(
          10,
          VerificationType.accountRecovery,
          user._id,
          {
            userId: user._id,
            type: VerificationType.accountRecovery,
          },
        );

        const subject = 'Account Recovery (Kindredly.ai)';
        const body = RECOVER_ACCOUNT_ACCESS_MSG(user, verification, config);

        sendEmail(
          [user.email],
          subject,
          body,
          MAIN_EMAIL_TEMPLATE,
          [],
          undefined,
          'You asked to recover your account.',
        );

        this.logRecoveryEmailForDev({
          flow: 'account-recovery',
          email: user.email,
          verificationCode: verification._id,
          subject,
          body,
        });

        return {
          requestAccepted: true,
          recoverable: false,
          nextStep: 'account-recovery' as const,
          reason: 'no_server_recovery_material' as const,
          message:
            'Password reset is disabled for this account because no recovery material is stored on the server. We sent a verification code so you can sign in and finish recovery with your saved recovery key.',
        };
      }

      const verification = await this.verificationService._addVerification(
        10,
        VerificationType.passwordReset,
        user._id,
        {
          userId: user._id,
          type: VerificationType.passwordReset,
        },
      );

      const subject = 'Password Reset (Kindredly.ai)';
      const body = RESET_PASSWORD_MSG(user, verification, config);

      sendEmail([user.email], subject, body, MAIN_EMAIL_TEMPLATE, [], undefined, 'You asked to reset your password.');

      this.logRecoveryEmailForDev({
        flow: 'password-reset',
        email: user.email,
        verificationCode: verification._id,
        subject,
        body,
      });

      return {
        requestAccepted: true,
        recoverable: true,
        nextStep: 'reset-password' as const,
      };
    } else {
      throw Error('No such user found.');
    }
  }

  // ROUTE-METHOD
  async recoverPassword(verificationCode: string) {
    const verification = await this.verificationService._getVerificationById(
      verificationCode,
      VerificationType.passwordReset,
    );

    if (verification) {
      const data = verification?.data as any;
      if (!data) {
        throw Error('Invalid verification code');
      }
      const user = await this.users.findById(data.userId);
      if (!user || user.deleted || user.loginType == LoginType.google) {
        throw Error('Unable to reset password for this user.');
      }

      if (user.passwordCopy != null) {
        await this.verificationService._invalidateVerification(verificationCode);
        return decryptPassword(user.passwordCopy);
      } else {
        return null;
      }
    } else {
      throw Error('Invalid verification code');
    }
  }

  // ROUTE-METHOD
  async resetPassword(verificationCode: string, newPassword: string) {
    const verification = await this.verificationService._getVerificationById(
      verificationCode,
      VerificationType.passwordReset,
    );

    if (verification) {
      const data = verification?.data as any;
      if (!data) {
        throw Error('Invalid verification code');
      }
      const user = await this.users.findById(data.userId);
      if (!user || user.deleted || user.loginType == LoginType.google) {
        throw Error('Unable to reset password for this user.');
      }
      await this.users.updateWithId(data.userId, {
        password: await secretForStorage(data.userId, 'password', newPassword),
        passwordCopy: null,
      });
      await this.verificationService._invalidateVerification(verificationCode);

      // Email-link resets are the canonical "my account was compromised"
      // flow — kill every outstanding session for the user.
      await SessionService.instance.revokeAllForUser(data.userId, 'password_reset');
    } else {
      throw Error('Invalid verification code');
    }
  }

  // ROUTE-METHOD
  async recoverAccountAccess(verificationCode: string, clientInfoData: ClientInfoView, req: Request) {
    const verification = await this.verificationService._getVerificationById(
      verificationCode,
      VerificationType.accountRecovery,
    );

    if (!verification) {
      throw Error('Invalid verification code');
    }

    const data = verification?.data as any;
    if (!data || data.type !== VerificationType.accountRecovery) {
      throw Error('Invalid verification code');
    }

    const user = await this.users.findById(data.userId);
    if (!user || user.deleted || user.loginType != LoginType.internal) {
      throw Error('Unable to recover access for this user.');
    }

    const authInfo = await this._getSuccessfulUserAuthInfo(user, clientInfoData, req);
    await this.verificationService._invalidateVerification(verificationCode);
    return authInfo;
  }

  // ROUTE-METHOD
  public async switchUser(
    ctx: RequestContext,
    targetUserId: string,
    pinpass: string,
    clientInfoData: ClientInfoView,
  ): Promise<{
    findUser: User;
    tokenData: TokenData;
    passwordForClient: string;
    recoveryKeyForClient: string;
  }> {
    await ctx.verifyInAccount(targetUserId);

    const targetUser = await ctx.getUserById(targetUserId);
    if (!targetUser || targetUser.accountId != ctx.accountId) throw Error('Failed to switch user, user not found');

    if (!pinpass || pinpass == '') {
      await ctx.verifyAdminOverUser(targetUserId);
    } else {
      const pinpassCheck = await checkPinpass(targetUser, pinpass);
      if (!pinpassCheck.ok) {
        throw Error(
          pinpassCheck.waitSec > 0
            ? pinWaitMessage(pinpassCheck.waitSec)
            : 'Failed to switch user, incorrect password or PIN',
        );
      }
    }

    await this.clientInfoService._loginUpdate(targetUser, clientInfoData, ctx.request);

    const tokenData = _createToken(targetUser, {renewable: canRenewSignIn(ctx.request)});

    let passwordForClient = null;
    if (targetUser.passwordCopy != null) {
      passwordForClient = decryptPassword(targetUser.passwordCopy);
    }

    let recoveryKeyForClient = null;
    if (targetUser.recoveryKey != null) {
      recoveryKeyForClient = decryptPassword(targetUser.recoveryKey);
    }

    return {
      findUser: targetUser,
      tokenData,
      passwordForClient,
      recoveryKeyForClient,
    };
  }

  // ROUTE-METHOD
  public async getTokenLoginUser(
    targetUserId: string,
    clientInfoData: ClientInfoView,
    request: Request,
  ): Promise<{
    findUser: User;
    tokenData: TokenData;
    passwordForClient: string;
    recoveryKeyForClient: string;
  }> {
    const user = await this.userService.getUserById(targetUserId);
    // The password sign-in's refusal: a token made before the account was locked or deleted is not
    // exchanged for a new one and the stored copies (SEC-16).
    if (!user || user.deleted) throw new HttpException(409, USER_NOT_FOUND_MESSAGE);
    if (user.disabled) throw new HttpException(409, 'User account is locked');

    await this.clientInfoService._loginUpdate(user, clientInfoData, request);

    const tokenData = _createToken(user, {renewable: canRenewSignIn(request)});

    let passwordForClient = null;
    if (user.passwordCopy != null) {
      passwordForClient = decryptPassword(user.passwordCopy);
    }

    let recoveryKeyForClient = null;
    if (user.recoveryKey != null) {
      recoveryKeyForClient = decryptPassword(user.recoveryKey);
    }

    return {
      findUser: user,
      tokenData,
      passwordForClient,
      recoveryKeyForClient,
    };
  }

  // ROUTE-METHOD
  public async verifyUserPinPass(
    ctx: RequestContext,
    overrideUserId: string,
    pinpass: string,
  ): Promise<{overrideUserId: string; tokenData: TokenData}> {
    if (overrideUserId === ctx.currentUserId) {
      throw Error('cannot override the currently signed-in user');
    }
    await ctx.verifyInAccount(overrideUserId);

    const targetUser = await ctx.getUserById(overrideUserId);
    if (!targetUser || targetUser.accountId != ctx.accountId) throw Error('user not found');

    if (targetUser.type != UserType.admin) {
      throw Error('permission override requires an admin user');
    }

    const currentUser = await ctx.getCurrentUser();

    if (currentUser.type != UserType.admin || pinpass != null) {
      if (!pinpass || pinpass == '') {
        throw Error('pin or password required.');
      }
      const pinpassCheck = await checkPinpass(targetUser, pinpass);
      if (!pinpassCheck.ok) {
        throw Error(pinpassCheck.waitSec > 0 ? pinWaitMessage(pinpassCheck.waitSec) : 'incorrect password or PIN');
      }
    }
    const tokenData = _createTempToken(targetUser, 'override');
    return {overrideUserId: targetUser._id, tokenData};
  }

  /**
   * A new sign-in for the same session, for an app that renews its sign-in before it ends (SEC-7
   * step 5). Refused for a temporary token, a Companion's device token and a sign-in with no
   * session, and for an ended session in every enforcement mode: renewing must never outlive a
   * sign-out.
   */
  public async renewSignIn(ctx: RequestContext, req: Request): Promise<{tokenData: TokenData}> {
    const authInfo = (req as any).authInfo as DataStoredInToken | undefined;
    if (!authInfo?.sessionId || authInfo.scope || isTemporaryToken(authInfo)) {
      throw new HttpException(403, 'This sign-in cannot be renewed');
    }
    const session = await SessionService.instance.checkSession(authInfo.sessionId, authInfo.userId, {
      accountId: authInfo.accountId,
      adopt: false,
      issuedAtSec: typeof (authInfo as any).iat === 'number' ? (authInfo as any).iat : undefined,
    });
    if (!session.ok) throw new HttpException(401, 'AuthSessionRevoked');
    // The person this sign-in is for, as they are now: someone who turned 18 or was made an admin
    // since gets a sign-in that ends. Never the parent a `tempAuthToken` in the body acts as, which
    // `getCurrentUser` would return, and whose sign-in this device would then hold.
    const user = await ctx.getUserById(authInfo.userId);
    if (!user || user.deleted || user.disabled) throw new HttpException(401, 'AuthSessionRevoked');
    return {tokenData: _createToken(user, {renewable: canRenewSignIn(req), sessionId: authInfo.sessionId})};
  }

  public async createDesktopHandoffToken(ctx: RequestContext): Promise<{tokenData: TokenData}> {
    const currentUser = await ctx.getCurrentUser();
    const tokenData = _createTempToken(currentUser, 'handoff');
    return {tokenData};
  }

  /**
   * Mints the Companion device-agent token during provisioning: scoped to
   * activity push + heartbeat, revocable via its own sessionId like any other
   * session. Minted for the CALLING user unless `targetUserId` names a child
   * the caller administers — the desktop Companion is linked by a parent from
   * their own session, and the device must upload as the child.
   *
   * A child's session links only with a parent's live approval (HAT-930): the phone's setup page
   * opens while the child is signed in, and a parent enters their PIN there (`/auth/permissionOverride`).
   * Linking names whose phone it is, so without this a child could link it to a sibling with looser
   * limits, or re-link one a parent set up. The page is open to the child, so the check is here.
   */
  public async mintCompanionToken(
    ctx: RequestContext,
    deviceId: string,
    targetUserId?: string,
  ): Promise<{token: string; deviceId: string}> {
    if (!deviceId || typeof deviceId !== 'string' || deviceId.length > 64) {
      throw new HttpException(400, 'invalid deviceId');
    }
    // The session, not the acting user: a parent's override makes the parent the acting user,
    // while the session stays the child's who is holding the phone.
    const sessionUser = await ctx.getUserById(ctx.getSessionUserId());
    if (sessionUser && sessionUser.type !== UserType.admin) {
      const adminUserId = ctx.getTempAuthUserId();
      const admin = adminUserId ? await ctx.getUserById(adminUserId) : null;
      if (!admin || admin.type !== UserType.admin || admin.accountId !== ctx.accountId) {
        throw new HttpException(403, 'A parent must approve this.');
      }
      // Without a target the phone is the child's holding it, never the parent who approved.
      const linkUserId = targetUserId || sessionUser._id;
      await ctx.verifySelfOrAdminOverUser(linkUserId);
      const linkUser = await ctx.getUserById(linkUserId);
      if (!linkUser || linkUser.type === UserType.admin)
        throw new HttpException(400, 'Only a child can be linked here.');
      const tokenData = _createCompanionToken(linkUser, deviceId);
      return {token: tokenData.token, deviceId};
    }
    const currentUser = await ctx.getCurrentUser();
    if (targetUserId && targetUserId !== currentUser._id) {
      await ctx.verifySelfOrAdminOverUser(targetUserId);
      const targetUser = await ctx.getUserById(targetUserId);
      if (!targetUser) throw new HttpException(404, 'target user not found');
      const tokenData = _createCompanionToken(targetUser, deviceId);
      return {token: tokenData.token, deviceId};
    }
    const tokenData = _createCompanionToken(currentUser, deviceId);
    return {token: tokenData.token, deviceId};
  }

  // ROUTE-METHOD
  public async invalidateSession(ctx: RequestContext) {
    const sessionId = ctx.request?.authInfo?.sessionId;
    if (sessionId) {
      await SessionService.instance.revokeSession(sessionId, 'signout');
    }
  }

  /**
   * Revokes every session for a user except the caller's own (when acting on
   * themselves). Parent/admin acting on another user revokes all of them.
   */
  public async signoutEverywhere(ctx: RequestContext, targetUserId: string) {
    await ctx.verifySelfOrAdminOverUser(targetUserId);
    const currentSessionId = ctx.request?.authInfo?.sessionId;
    const exceptSessionId = ctx.authUserId === targetUserId ? currentSessionId : undefined;
    return await SessionService.instance.revokeAllForUser(targetUserId, 'signout_everywhere', exceptSessionId);
  }

  /**
   * Ends a child's sign-ins on one device, from the child's Signed-in sessions page (SEC-7 step 8,
   * R10). The device keeps the child and every rule until a parent signs in on it again.
   */
  public async signoutDevice(ctx: RequestContext, targetUserId: string, clientId: string) {
    await ctx.verifyAdminOverUser(targetUserId);
    return await SessionService.instance.revokeForClient(targetUserId, clientId, 'signout_device');
  }

  private async _getSuccessfulUserAuthInfo(
    user: User,
    clientInfoData: Record<string, any>,
    req: Request,
  ): Promise<UserAuthInfo> {
    await this.clientInfoService._loginUpdate(user, clientInfoData, req);

    const tokenData = _createToken(user, {renewable: canRenewSignIn(req)});

    let passwordForClient = null;
    if (user.passwordCopy != null) {
      passwordForClient = decryptPassword(user.passwordCopy);
    }

    let recoveryKeyForClient = null;
    if (user.recoveryKey != null) {
      recoveryKeyForClient = decryptPassword(user.recoveryKey);
    }

    return {
      findUser: user,
      tokenData,
      passwordForClient,
      recoveryKeyForClient,
    };
  }
}

export default AuthService;
