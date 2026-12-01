import type {Response} from 'express';

/**
 * Headers for any answer that carries stored or fetched bytes (SEC-30). A box serves the app and
 * the API from one origin, so bytes someone uploaded must never run there as a page. The apps read
 * these answers with fetch or show them in <img>, and both ignore the sandbox.
 */
export const SANDBOX_CSP = "default-src 'none'; style-src 'unsafe-inline'; sandbox";

const SHOWN_AS_IS = [/^image\//, /^video\//, /^audio\//, /^application\/pdf$/, /^text\/plain$/];

/**
 * The Content-Type a stored file may be sent with: images, video, audio, PDF and plain text keep
 * theirs; anything else (HTML, SVG documents served as files, scripts) goes out as a download.
 * `type` null leaves Content-Type to the caller.
 */
export function setStoredFileHeaders(res: Response, type: string | null): void {
  res.set('Content-Security-Policy', SANDBOX_CSP);
  res.set('X-Content-Type-Options', 'nosniff');
  if (type == null) return;
  const media = String(type).split(';')[0].trim().toLowerCase();
  if (media !== 'image/svg+xml' && SHOWN_AS_IS.some((re) => re.test(media))) {
    res.set('Content-Type', media);
  } else {
    res.set('Content-Type', 'application/octet-stream');
    res.set('Content-Disposition', 'attachment');
  }
}
