import {UserRepo} from '@/db/user.repo';
import {VerificationRepo} from '@/db/verification.repo';
import {RequestContext} from '../base/request_context';
import {VerificationType} from 'tset-sharedlib/shared.types';
import {generateToken} from '@/utils/crypto_util';
import {recordSecurityEvent, SECURITY_EVENT_TYPES} from '@/services/security_event.service';
import {config} from '@/config';

class VerificationService {
  private verifications = new VerificationRepo();
  private users = new UserRepo();

  //Verification
  /**
   * A code works only where it was issued (SEC-1): a row of any type but `expectedType` reads as no
   * row, so an invite code can't reset the inviter's password. The row's `type` column decides, not
   * `data.type` (an email check row stores `data.type: 'verifyemail'`). `VERIFICATION_TYPE_CHECK=log`
   * lets a mismatch through and only records it.
   */
  async _getVerificationById(id: string, expectedType: VerificationType | VerificationType[]) {
    const verification = await this.verifications.findById(id);
    if (!!verification) {
      const now = new Date();
      if (new Date(verification.expiresAt) < now) {
        console.log('Verification expired', {type: verification.type, expiresAt: verification.expiresAt});
        this.verifications.deleteWithId(id);
        return null;
      }
      const expected = Array.isArray(expectedType) ? expectedType : [expectedType];
      if (!expected.includes(verification.type as VerificationType)) {
        recordSecurityEvent({
          eventType: SECURITY_EVENT_TYPES.AUTH_VERIFICATION_TYPE_MISMATCH,
          severity: 'warn',
          detail: {
            expectedType: expected.join(','),
            actualType: verification.type,
            enforced: config.verificationTypeCheck === 'enforce',
          },
        });
        if (config.verificationTypeCheck === 'enforce') return null;
      }
    }
    return verification;
  }

  async _updateVerificationData(id, data) {
    await this.verifications.updateWithId(id, {data});
  }

  async _invalidateVerification(id: string) {
    await this.verifications.deleteWithId(id);
  }

  async _findPendingFamilyInviteForEmail(email: string) {
    return await this.verifications.findPendingFamilyInviteForEmail(email);
  }

  // ROUTE-METHOD
  async getFamilyInviteInfo(code: string) {
    const verification = await this.verifications.findById(code);
    if (!verification || verification.type !== VerificationType.joinFamily) {
      throw Error('Invalid verification code');
    }
    if (!verification || verification.expiresAt < new Date()) {
      throw Error('Expired code');
    }

    const data = verification.data as Record<string, any>;
    const user = await this.users.findByEmail(data.email);
    data.alreadyHasAccount = user != null;
    return data;
  }

  async cancelFamilyInvite(ctx: RequestContext, code: string) {
    // Only an admin invites, so only an admin lists or cancels (SEC-1); the app shows these to admins only.
    await ctx.verifyCurrentUserIsAdmin();
    await this.verifications.deleteWhere({_id: code, filterKey: ctx.accountId, type: VerificationType.joinFamily});
  }

  async listFamilyInvites(ctx: RequestContext) {
    if (!ctx.accountId) {
      throw Error('Invalid account id');
    }
    await ctx.verifyCurrentUserIsAdmin();
    return await this.verifications.where({type: VerificationType.joinFamily, filterKey: ctx.accountId});
  }

  /** Removes every open code of one type for one key, such as a person's email codes (SEC-17). */
  async _deleteVerificationsFor(filterKey: string, type: VerificationType) {
    await this.verifications.deleteWhere({filterKey, type});
  }

  async _addVerification(minutesUntilExpiration: number, type: VerificationType, filterKey: string, data: any) {
    const id = 't' + generateToken();
    const now = new Date();
    let expiresAt = null;
    if (minutesUntilExpiration && minutesUntilExpiration > 0) {
      expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + minutesUntilExpiration);
    }

    const info = {
      _id: id,
      type,
      filterKey,
      data: data,
      createdAt: now,
      expiresAt: expiresAt,
    };

    await this.verifications.create(info);

    return info;
  }
}

export default VerificationService;
