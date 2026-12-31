import Verification from '../../../tset-sharedlib/src/schemas/public/Verification';
import {emailBody} from '@/templates/email.templates';
import {escapeHtml} from '@/utils/text_utils';

export const WELCOME_TITLE_MESSAGE = `Welcome to Kindredly (Kindredly.ai)!`;

export function THANK_YOU_FOR_JOINING_MSG(config: {serverHostname: string}) {
  return (
    `Thanks for signing up! We are thrilled to have you. <br/> <br/> If you haven't already, your next step is to install our ` +
    `<a href="${config.serverHostname}/download">browser extension</a>. Please <a href="${config.serverHostname}/contactUs">reach out</a> ` +
    `if you have any questions or concerns. Learn more about Kindredly at <a href="${config.serverHostname}/">Kindredly.ai</a>`
  );
}

export const ERROR_MESSAGE: Record<string, string> = {
  USERNAME_TAKEN: 'User already exists',
  EMAIL_TAKEN: 'User with this email already registered.',
};

export function RESET_PASSWORD_MSG(user, verification: Verification, config: {serverHostname: string}) {
  return emailBody({
    category: 'Account security',
    headline: 'Reset your password',
    lead:
      `Enter this code to reset the password for <strong>${escapeHtml(user.username)}</strong>, ` +
      `or use the button below.`,
    code: verification._id,
    codeNote: 'This code expires in 10 minutes.',
    action: {
      label: 'Reset password',
      href: `${config.serverHostname}/kindredapp/#/forgotPassword?verificationCode=${verification._id}`,
    },
    secondary: {
      label: 'If you did not ask for this, ignore this email or contact support.',
      href: `${config.serverHostname}/contactUs`,
    },
  });
}

export function RECOVER_ACCOUNT_ACCESS_MSG(user, verification: Verification, config: {serverHostname: string}) {
  return emailBody({
    category: 'Account security',
    headline: 'Recover your account',
    lead:
      `Enter this code to recover the account for <strong>${escapeHtml(user.username)}</strong>, ` +
      `or use the button below. After signing in, go to Encryption Settings and use your saved recovery key ` +
      `to restore access to your encrypted data.`,
    code: verification._id,
    codeNote: 'This code expires in 10 minutes.',
    action: {
      label: 'Continue recovery',
      href: `${config.serverHostname}/kindredapp/#/forgotPassword/recovery?verificationCode=${verification._id}`,
    },
    secondary: {
      label: 'If you did not ask for this, ignore this email or contact support.',
      href: `${config.serverHostname}/contactUs`,
    },
  });
}

export function ACCOUNT_INVITE_MSG(
  accountUser,
  config,
  inviteLink: string,
  inviteCode: string,
  inviterName: string,
  message: string,
) {
  // The lead is HTML, so the name and the message are escaped there. `emailBody` escapes the headline
  // and the secondary line itself, so the name goes into those as typed (escaped twice, "O'Brien"
  // read "O&#39;Brien", HAT-1468).
  const note =
    message && message !== 'null' ? `<br/><br/><strong>Invite message:</strong><br/>${escapeHtml(message)}` : '';
  return emailBody({
    category: 'Family invitation',
    tone: 'info',
    headline: `Join ${inviterName}'s family`,
    lead: `You have been invited to join ${escapeHtml(inviterName)}'s Kindredly family.${note}`,
    details: [
      ['Invite code', inviteCode],
      ['Expires', 'In 48 hours'],
    ],
    action: {label: 'Join the family', href: inviteLink},
    secondary: {
      label: `Only join if you know ${inviterName}. Their email is ${accountUser.email}.`,
    },
  });
}

export function INVITATION_TO_ACCOUNT(config, inviteCode: string, invitedEmail: string) {
  return emailBody({
    category: 'Family invitation',
    headline: 'Your invitation is on its way',
    lead:
      `${escapeHtml(invitedEmail)} should receive an email with a link to join your family shortly. ` +
      `The link expires in 48 hours.`,
    secondary: {label: 'Manage your family', href: `${config.serverHostname}/kindredapp/#/settings`},
  });
}
