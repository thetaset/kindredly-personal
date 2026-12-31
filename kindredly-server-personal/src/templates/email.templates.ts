import {config} from '@/config';
import {escapeHtml} from '@/utils/text_utils';
import fs from 'fs';
import path from 'path';

/**
 * The body of every templated email is built by `emailBody` below. It is the
 * "Quiet" design the founder picked on 2026-12-02 (HAT-1455): a category line,
 * a headline, one lead paragraph, an optional details panel, an optional code,
 * and one button. The wrapper (`kindred_email_template.html`) supplies the card,
 * the wordmark and the footer, so a body must not draw its own outer padding.
 *
 * Inline styles, tables and a system font stack on purpose: Gmail strips a
 * <style> block's font-family and Outlook ignores border-radius, and this is the
 * markup that survives both.
 */
const EMAIL_FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const EMAIL_MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';

export type EmailTone = 'danger' | 'info' | 'neutral';

export interface EmailBodyOptions {
  category?: string;
  tone?: EmailTone;
  headline: string;
  /** Trusted HTML: callers pass links and <br/> that are already escaped. */
  lead?: string;
  details?: Array<[string, string]>;
  code?: string;
  codeNote?: string;
  action?: {label: string; href: string};
  secondary?: {label: string; href?: string};
}

function toneColor(tone?: EmailTone): string {
  if (tone === 'danger') return '#b02a37';
  if (tone === 'info') return '#1772ab';
  return '#5f6b78';
}

function detailsPanel(rows: Array<[string, string]>): string {
  const trs = rows
    .map(
      ([label, value]) =>
        `<tr>` +
        `<td style="padding:5px 0;font:500 12px/1.5 ${EMAIL_FONT};color:#6c757d;">${escapeHtml(label)}</td>` +
        `<td align="right" style="padding:5px 0;font:500 14px/1.5 ${EMAIL_FONT};color:#23282e;">${escapeHtml(value)}</td>` +
        `</tr>`,
    )
    .join('');
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" ` +
    `style="margin-top:22px;background:#f5f7fa;border-radius:12px;">` +
    `<tr><td style="padding:12px 16px;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${trs}</table>` +
    `</td></tr></table>`
  );
}

function codePanel(code: string, note?: string): string {
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" ` +
    `style="margin-top:22px;background:#f5f7fa;border-radius:12px;">` +
    `<tr><td align="center" style="padding:20px 16px;">` +
    `<div style="font:600 32px/1.2 ${EMAIL_MONO};letter-spacing:8px;color:#23282e;">${escapeHtml(code)}</div>` +
    (note
      ? `<div style="margin-top:8px;font:400 12px/1.5 ${EMAIL_FONT};color:#6c757d;">${escapeHtml(note)}</div>`
      : '') +
    `</td></tr></table>`
  );
}

function actionButton(label: string, href: string): string {
  return (
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;"><tr>` +
    `<td style="background:#1772ab;border-radius:10px;">` +
    `<a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 24px;font:600 15px/1 ${EMAIL_FONT};color:#ffffff !important;text-decoration:none;">${escapeHtml(label)}</a>` +
    `</td></tr></table>`
  );
}

export function emailBody(opts: EmailBodyOptions): string {
  const parts: string[] = [];

  if (opts.category) {
    parts.push(
      `<div style="font:600 11px/1 ${EMAIL_FONT};letter-spacing:1.4px;text-transform:uppercase;color:${toneColor(opts.tone)};">${escapeHtml(opts.category)}</div>`,
    );
  }

  parts.push(
    `<h1 style="margin:${opts.category ? '10px' : '0'} 0 0 0;font:600 24px/1.3 ${EMAIL_FONT};letter-spacing:-.3px;color:#23282e;">${escapeHtml(opts.headline)}</h1>`,
  );

  if (opts.lead) {
    parts.push(`<p style="margin:12px 0 0 0;font:400 15px/1.6 ${EMAIL_FONT};color:#4a5158;">${opts.lead}</p>`);
  }

  if (opts.details && opts.details.length > 0) parts.push(detailsPanel(opts.details));
  if (opts.code) parts.push(codePanel(opts.code, opts.codeNote));
  if (opts.action) parts.push(actionButton(opts.action.label, opts.action.href));

  if (opts.secondary) {
    const body = opts.secondary.href
      ? `<a href="${escapeHtml(opts.secondary.href)}" style="color:#1772ab;">${escapeHtml(opts.secondary.label)}</a>`
      : escapeHtml(opts.secondary.label);
    parts.push(`<p style="margin:14px 0 0 0;font:400 13px/1.5 ${EMAIL_FONT};color:#6c757d;">${body}</p>`);
  }

  return parts.join('');
}

export function getContactUsEmailTemplate(type, refId) {
  if (type == 'waitinglist') {
    return {
      subject: `Joined waiting list.`,
      body: emailBody({
        category: 'Kindredly',
        headline: 'You are on the waiting list',
        lead: 'We will reach out as soon as there is an opening.',
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  } else if (['suggestion'].includes(type)) {
    return {
      subject: `Suggestion Submitted`,
      body: emailBody({
        category: 'Support',
        headline: 'Thanks for the suggestion',
        lead: 'We really appreciate your feedback and will do our best to get back to you.',
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  } else if (['unsolicitedContact', 'unsolicitedInvite'].includes(type)) {
    return {
      subject: `Unsolicited Reported Submitted`,
      body: emailBody({
        category: 'Support',
        headline: 'Thanks for the report',
        lead: 'We will work to address this issue as soon as possible.',
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  } else if (['contentIssue'].includes(type)) {
    return {
      subject: `Content Issue Reported`,
      body: emailBody({
        category: 'Support',
        headline: 'Thanks for the report',
        lead: 'We will work to address this issue as soon as possible.',
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  } else if (['support'].includes(type)) {
    return {
      subject: `Support Request`,
      body: emailBody({
        category: 'Support',
        headline: 'We got your message',
        lead: 'We will review your request and get back to you as soon as possible. We are a small team, so it may take a little while.',
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  } else if (['bug'].includes(type)) {
    return {
      subject: `Bug Report Received`,
      body: emailBody({
        category: 'Support',
        headline: 'Thanks for the bug report',
        lead: 'We will review it and work on a fix as soon as possible.',
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  } else {
    return {
      subject: `${type} submission received`,
      body: emailBody({
        category: 'Support',
        headline: 'We got your submission',
        lead: `Someone from our team will review your ${escapeHtml(type)} submission and get back to you as soon as possible. We are a small team, so it may take a little while.`,
        secondary: {label: 'Learn more at kindredly.ai', href: config.serverHostname},
      }),
    };
  }
}
export const KEY_DIL = '_0-0_';

/**
 * The HTML wrapper every templated email is rendered into. `CONTENT_BODY` is the
 * substitution marker `sendEmail` replaces, so the fallback below is not a
 * disabled template - it is the message with no wrapper around it.
 * `<!--REASON-->` is replaced with the "why you got this" line, or nothing.
 *
 * RESOLVED AGAINST __dirname, NOT THE WORKING DIRECTORY. This used to read
 * `'src/templates/...'`, which only worked because the Dockerfile happens to
 * leave the CWD at the package root; it broke under any other launcher. The .html
 * is not compiled into `dist/`, so the compiled build has to reach back into
 * `src/` for it - hence two candidates rather than one.
 */
const TEMPLATE_CANDIDATES = [
  path.resolve(__dirname, 'kindred_email_template.html'), // ts-node / dev, running out of src/
  path.resolve(__dirname, '../../src/templates/kindred_email_template.html'), // dist/templates -> src/templates
  path.resolve(process.cwd(), 'src/templates/kindred_email_template.html'), // the historical path
];

export let MAIN_EMAIL_TEMPLATE = 'CONTENT_BODY';
const templatePath = TEMPLATE_CANDIDATES.find((candidate) => fs.existsSync(candidate));
if (templatePath) {
  try {
    MAIN_EMAIL_TEMPLATE = fs.readFileSync(templatePath).toString();
  } catch (error) {
    console.error(`Failed to read the email template at ${templatePath}`, error);
  }
} else {
  // Previously silenced on a self-hosted box, because the file was excluded from
  // the sync and so was guaranteed missing there. It is synced now, so a box
  // missing it is a real problem and says so.
  console.error('Failed to load email template; emails will be sent without their wrapper');
}

export const friendRequestTemplate = {
  subject(displayedInviterName: any): string {
    return `Friend Request from ${displayedInviterName} on Kindredly`;
  },

  content(inviterName: any, inviteMessage: any, accountUser: any): string {
    // The sender writes their name and the message. The lead is HTML, so the message is escaped
    // here; `emailBody` escapes the headline and the secondary line itself, so the name goes into
    // those as typed (escaped twice, "O'Brien" read "O&#39;Brien", HAT-1468).
    const message = inviteMessage ? escapeHtml(inviteMessage) : '';
    return emailBody({
      category: 'Friend request',
      tone: 'info',
      headline: `${inviterName} sent you a friend request`,
      lead:
        `Kindredly is a browser extension and website that helps families safely explore the web. ` +
        `It does not look like you have an account yet.` +
        (message ? `<br/><br/><strong>Invite message:</strong><br/>${message}` : ''),
      action: {label: 'Create your account', href: `${config.serverHostname}/kindredapp/#/register`},
      secondary: {label: `${inviterName}'s email is ${accountUser.email}.`},
    });
  },
};
