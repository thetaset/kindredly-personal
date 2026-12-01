import dns from 'dns';
import http from 'http';
import https from 'https';
import net from 'net';
import type {AxiosRequestConfig} from 'axios';

/**
 * SSRF guard for fetching user-supplied URLs (proxy endpoints, metadata
 * lookups). Blocks requests that would land on private/internal addresses —
 * cloud metadata (169.254.169.254), localhost, VPC-internal services, etc.
 *
 * Defense is layered so DNS tricks can't bypass it:
 *  - assertSafeExternalUrl: protocol allowlist + literal-IP check up front
 *  - guarded agents: every DNS resolution (initial and redirect hops) is
 *    checked at connection time, so check-then-fetch races don't apply
 *  - beforeRedirect: re-checks protocol and literal-IP redirect targets,
 *    which skip DNS lookup entirely
 *
 * Personal/private servers that legitimately fetch from their own LAN can
 * opt out with ALLOW_PRIVATE_NETWORK_FETCH=true.
 */

const DEFAULT_TIMEOUT_MS = 20000;
const DEFAULT_MAX_RESPONSE_BYTES = 25 * 1024 * 1024;

function allowPrivateNetworkFetch(): boolean {
  return process.env.ALLOW_PRIVATE_NETWORK_FETCH === 'true';
}

function ipv4ToInt(ip: string): number {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}

function inCidr(ipInt: number, cidrBase: string, bits: number): boolean {
  const shift = 32 - bits;
  return ipInt >>> shift === ipv4ToInt(cidrBase) >>> shift;
}

const FORBIDDEN_IPV4_CIDRS: Array<[string, number]> = [
  ['0.0.0.0', 8], // "this network"
  ['10.0.0.0', 8], // private
  ['100.64.0.0', 10], // CGNAT
  ['127.0.0.0', 8], // loopback
  ['169.254.0.0', 16], // link-local + cloud metadata
  ['172.16.0.0', 12], // private
  ['192.0.0.0', 24], // IETF protocol assignments
  ['192.0.2.0', 24], // documentation
  ['192.88.99.0', 24], // 6to4 relay anycast
  ['192.168.0.0', 16], // private
  ['198.18.0.0', 15], // benchmarking
  ['198.51.100.0', 24], // documentation
  ['203.0.113.0', 24], // documentation
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // reserved + broadcast
];

function isForbiddenIpv4(ip: string): boolean {
  const ipInt = ipv4ToInt(ip);
  return FORBIDDEN_IPV4_CIDRS.some(([base, bits]) => inCidr(ipInt, base, bits));
}

/**
 * The 16 bytes of an IPv6 address, or null when it isn't one. Takes any spelling Node accepts: a
 * zone id, `::` anywhere, a dotted IPv4 tail, and the hex form Node writes for a mapped address
 * (`[::ffff:169.254.169.254]` becomes host `::ffff:a9fe:a9fe`, SEC-3).
 */
export function ipv6Bytes(ip: string): number[] | null {
  let s = ip.toLowerCase().replace(/%.*$/, '');
  if (net.isIPv6(s) === false) return null;
  const dotted = s.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (dotted) s = s.slice(0, -dotted[1].length) + '0:0';
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const groups = halves.length === 2 ? [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail] : head;
  if (groups.length !== 8 || !groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return null;
  const bytes = groups.flatMap((g) => [parseInt(g, 16) >> 8, parseInt(g, 16) & 0xff]);
  if (dotted) bytes.splice(12, 4, ...dotted[1].split('.').map(Number));
  return bytes;
}

/**
 * Only global unicast passes. An IPv6 address that carries an IPv4 one (mapped, translated, NAT64,
 * 6to4) is judged by that IPv4 address, so no spelling of 169.254.169.254 gets through.
 */
function isForbiddenIpv6(ip: string): boolean {
  const b = ipv6Bytes(ip);
  if (!b) return true;
  const zero = (from: number, to: number) => b.slice(from, to).every((x) => x === 0);
  const v4At = (i: number) => b.slice(i, i + 4).join('.');
  if (zero(0, 10) && b[10] === 0xff && b[11] === 0xff) return isForbiddenIpv4(v4At(12)); // ::ffff:0:0/96 mapped
  if (zero(0, 8) && b[8] === 0xff && b[9] === 0xff && zero(10, 12)) return isForbiddenIpv4(v4At(12)); // ::ffff:0:0:0/96 translated
  if (b[0] === 0x00 && b[1] === 0x64 && b[2] === 0xff && b[3] === 0x9b && zero(4, 12)) return isForbiddenIpv4(v4At(12)); // 64:ff9b::/96 NAT64
  if (b[0] === 0x20 && b[1] === 0x02) return isForbiddenIpv4(v4At(2)); // 2002::/16 6to4
  if (zero(0, 12)) return true; // ::/96: unspecified, loopback, IPv4-compatible
  if (b[0] === 0x20 && b[1] === 0x01 && b[2] === 0x00 && b[3] === 0x00) return true; // 2001::/32 Teredo
  if (b[0] === 0x20 && b[1] === 0x01 && b[2] === 0x0d && b[3] === 0xb8) return true; // 2001:db8::/32 documentation
  if (b[0] === 0x3f && b[1] === 0xff && (b[2] & 0xf0) === 0) return true; // 3fff::/20 documentation
  return (b[0] & 0xe0) !== 0x20; // outside 2000::/3: local, link-local, multicast or reserved
}

export function isForbiddenIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) return isForbiddenIpv4(ip);
  if (family === 6) return isForbiddenIpv6(ip);
  return true; // not an IP at all — treat as forbidden where an IP is expected
}

/**
 * Validates protocol and literal-IP hosts of a user-supplied URL. Hostnames
 * are validated at DNS-resolution time by the guarded agents.
 * Throws on invalid/forbidden URLs; returns the parsed URL otherwise.
 */
export function assertSafeExternalUrl(rawUrl: unknown): URL {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('A URL is required');
  }
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch (e) {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`URL protocol not allowed: ${parsed.protocol}`);
  }
  if (allowPrivateNetworkFetch()) {
    return parsed;
  }
  // URL.hostname wraps IPv6 literals in brackets
  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host) && isForbiddenIp(host)) {
    throw new Error(`URL host not allowed: ${parsed.hostname}`);
  }
  return parsed;
}

// dns.lookup-compatible wrapper that rejects private/internal results. Used
// as the agent-level lookup so every connection (including redirect hops) is
// checked against the addresses actually being dialed.
function guardedLookup(hostname: string, options: any, callback: any) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  dns.lookup(hostname, {...options, all: true}, (err, addresses: any) => {
    if (err) {
      callback(err);
      return;
    }
    const list: Array<{address: string; family: number}> = Array.isArray(addresses) ? addresses : [addresses];
    if (!allowPrivateNetworkFetch()) {
      const blocked = list.find((entry) => isForbiddenIp(entry.address));
      if (blocked) {
        callback(new Error(`Blocked fetch: ${hostname} resolves to a private address`));
        return;
      }
    }
    if (options.all) {
      callback(null, list);
    } else {
      callback(null, list[0].address, list[0].family);
    }
  });
}

// keepAlive matches Node >= 19's default global agent — without it these
// custom agents would silently disable connection reuse for every guarded
// fetch (fresh DNS + TCP + TLS per request to the same host).
// The pool bounds matter because free-socket pools are per-host and the hosts
// here are user-supplied: without maxFreeSockets/timeout the pools grow with
// every distinct domain ever fetched and each idle TLS socket retains its
// buffers. `timeout` is the idle-socket reap (it does not abort in-flight
// requests — DEFAULT_TIMEOUT_MS covers those).
const AGENT_LIMITS = {keepAlive: true, maxSockets: 64, maxFreeSockets: 8, timeout: 30000};

// Node never calls `lookup` for a literal address, so the lookup guard alone misses a caller that
// skips assertSafeExternalUrl. Each new socket is checked again here: a literal forbidden host is
// refused before dialling, and any socket whose connected address is forbidden is destroyed before
// the request is written (SEC-3).
function guardConnection(agentProto: any, agent: http.Agent, args: any[]) {
  const options = args[0] && typeof args[0] === 'object' ? args[0] : {};
  const host = String(options.host || options.hostname || '').replace(/^\[|\]$/g, '');
  if (!allowPrivateNetworkFetch() && net.isIP(host) && isForbiddenIp(host)) {
    // Through the agent's own callback, so the request emits 'error' (a throw here could escape a
    // redirect handler).
    const error = new Error(`Blocked fetch: ${host} is a private address`);
    const callback = args.find((a) => typeof a === 'function');
    if (callback) {
      process.nextTick(() => callback(error));
      return undefined;
    }
    const refused = new net.Socket();
    process.nextTick(() => refused.destroy(error));
    return refused;
  }
  const socket: net.Socket = agentProto.createConnection.apply(agent, args);
  if (!allowPrivateNetworkFetch()) {
    socket.once('connect', () => {
      if (socket.remoteAddress && isForbiddenIp(socket.remoteAddress)) {
        socket.destroy(new Error(`Blocked fetch: ${host} connected to a private address`));
      }
    });
  }
  return socket;
}

export class GuardedHttpAgent extends http.Agent {
  createConnection(...args: any[]) {
    return guardConnection(http.Agent.prototype, this, args);
  }
}

class GuardedHttpsAgent extends https.Agent {
  createConnection(...args: any[]) {
    return guardConnection(https.Agent.prototype, this, args);
  }
}

const guardedHttpAgent = new GuardedHttpAgent({lookup: guardedLookup, ...AGENT_LIMITS} as http.AgentOptions);
const guardedHttpsAgent = new GuardedHttpsAgent({lookup: guardedLookup, ...AGENT_LIMITS} as https.AgentOptions);

// Redirect targets with literal-IP hosts never hit DNS lookup, so the agent
// guard can't see them — validate each hop here.
function beforeRedirect(options: {protocol?: string; hostname?: string}) {
  if (options.protocol && options.protocol !== 'http:' && options.protocol !== 'https:') {
    throw new Error(`Blocked redirect to protocol: ${options.protocol}`);
  }
  if (allowPrivateNetworkFetch()) return;
  const host = String(options.hostname || '').replace(/^\[|\]$/g, '');
  if (net.isIP(host) && isForbiddenIp(host)) {
    throw new Error(`Blocked redirect to private address: ${host}`);
  }
}

/**
 * Axios config that enforces the SSRF guard. Spread over any request that
 * fetches a user-supplied URL: axios.get(url, safeFetchConfig({...})).
 */
export function safeFetchConfig(extra: AxiosRequestConfig = {}): AxiosRequestConfig {
  return {
    timeout: DEFAULT_TIMEOUT_MS,
    maxRedirects: 5,
    // Bound buffered (non-stream) responses — without this, a user-supplied
    // URL serving unbounded content is held in memory until the timeout.
    // Streams are unaffected (callers cap those separately).
    maxContentLength: DEFAULT_MAX_RESPONSE_BYTES,
    maxBodyLength: DEFAULT_MAX_RESPONSE_BYTES,
    ...extra,
    httpAgent: guardedHttpAgent,
    httpsAgent: guardedHttpsAgent,
    beforeRedirect,
  } as AxiosRequestConfig;
}
