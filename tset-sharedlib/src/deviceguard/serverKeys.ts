/**
 * The public keys of Kindredly's own servers (CHP-22): P-256, DER in base64, one line each.
 *
 * A guardian's pause and Remove device are messages the server signs (`companion_signing.ts`), and
 * the part of the Companion that runs as an administrator acts on them only when the signature is
 * right. It used to learn the key from a file in the child's own folder, where a child could put
 * their own first. These are written into the scripts it runs instead
 * (`kindredly-companion-guard.sh`, `companion-helper.sh`, `browser_pause_macos.sh`, and
 * `browser_pause_windows.ps1`, which Windows' helper reads them from), and `serverKeys.test.ts` in
 * tset-electron keeps every copy the same as this list.
 *
 * Production's key comes from `COMPANION_SIGNING_KEY`, or from the JWT secret while that is unset. A
 * server that signs with another key says so in its log at start (`companionKeyProblem`): installed
 * computers would then refuse its pauses. To change it, add the new key here, release the Companion,
 * and only then change the server.
 */
export const KINDREDLY_SERVER_KEYS: readonly string[] = [
  'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEnMM1UYQNBLaaDrcUg4QCTjNRBfIn1nygwGx5Ph5aj0OYIQ5VW/IkghszeUaBTWLQ9NUJ5AsIWxqlNmR8/o1yQg==',
]

/** A public key as PEM or bare base64, without its lines, or '' for anything else. */
export function publicKeyBody(pem: string | null | undefined): string {
  const body = String(pem || '').replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s+/g, '')
  return /^[A-Za-z0-9+/=]{40,400}$/.test(body) ? body : ''
}

/** Whether installed Companions already hold this key. */
export function isKindredlyServerKey(pem: string | null | undefined): boolean {
  const body = publicKeyBody(pem)
  return !!body && KINDREDLY_SERVER_KEYS.includes(body)
}

/**
 * Is this address Kindredly's production server? Its key is in the list above, so nothing the
 * Companion's own folder says about the key counts. Any other address, a family's box or a test
 * server, has a key of its own.
 */
export function isKindredlyProductionServer(serverBaseUrl: string | null | undefined): boolean {
  try {
    const url = new URL(String(serverBaseUrl || ''))
    const host = url.hostname.toLowerCase()
    return url.protocol === 'https:' && (host === 'api4.thetaset.com' || host === 'kindredly.ai' || host.endsWith('.kindredly.ai'))
  } catch {
    return false
  }
}
