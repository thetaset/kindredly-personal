/**
 * The address to show for a server that is not Kindredly's own.
 *
 * A computer can be linked to the cloud or to a custom server (a box, a dev stack, a family's own
 * address). When a parent's PIN fails, "Can't reach Kindredly" is wrong on a custom server and
 * hides the one fact that explains the failure: which server holds the account being typed.
 *
 * The cloud is `kindredly.ai` and the API hosts under `thetaset.com` — the same set the Companion
 * already treats as "not a box" (`isCloudServer`, `tset-electron/src/boxAuthority.ts`). Everything
 * else is named by its host and port; the cloud gives `''`, so a surface can say "Kindredly" and
 * name no server the person never chose.
 */
const CLOUD_HOSTS = ['kindredly.ai', 'thetaset.com']

export function customServerLabel(serverBaseUrl: string | null | undefined): string {
  const raw = String(serverBaseUrl || '').trim()
  if (!raw) return ''
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return ''
  }
  const host = url.hostname.toLowerCase()
  const cloud = CLOUD_HOSTS.some((cloudHost) => host === cloudHost || host.endsWith(`.${cloudHost}`))
  return cloud ? '' : url.host
}
