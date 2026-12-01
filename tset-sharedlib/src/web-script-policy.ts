/**
 * The web app's script policy (SEC-8 step 5): which scripts a Kindredly page may run. It has no
 * `default-src`, so frames, pictures and fetches are untouched; only scripts, workers and plugins
 * are limited.
 *
 * A box sends it report-only (`tset-server/src/base/webapp_static.ts`), and the app records what it
 * would block in the log a bug report attaches. The production `index.html` gets it as a `<meta>`,
 * which can't be report-only, only after a browser run of the production build shows that Google
 * and Apple sign-in, Stripe, the picture filter's WebAssembly and workers, Kindredly Apps and the PDF
 * reader all work under it. The cloud's report-only copy is a CloudFront response headers policy.
 *
 * No `base-uri`: the snapshot viewer's `srcdoc` frame inherits this policy, and a snapshot's own
 * `<base>` is what finds its pictures. `script-src` already stops a planted `<base>` from loading
 * script from elsewhere.
 */
export const WEB_SCRIPT_POLICY = [
  "script-src 'self' 'wasm-unsafe-eval' https://accounts.google.com https://appleid.cdn-apple.com https://js.stripe.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
].join('; ');
