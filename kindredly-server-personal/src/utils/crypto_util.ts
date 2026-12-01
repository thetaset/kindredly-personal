import {config} from '@/config';
import crypto from 'crypto';

const webcrypto = crypto.webcrypto as any;
const subtle = webcrypto.subtle as any;

export function hashString(st: string) {
  return hashStringWithSalt(st, passwordSalt);
}

export const passwordSalt = String(config.passwordSalt);

export function secureCompareSecrets(secret1: string, secret2: string) {
  // Hash both sides first: timingSafeEqual requires equal-length buffers and
  // would otherwise throw (leaking length) on mismatched-length inputs.
  const a = crypto.createHash('sha256').update(String(secret1)).digest();
  const b = crypto.createHash('sha256').update(String(secret2)).digest();
  return crypto.timingSafeEqual(a, b);
}
/**
 * @method isEmpty
 * @param {String | Number | Object} value
 * @returns {Boolean} true & false
 * @description this value is Empty Check
 */
export const isEmpty = (value: string | number | object): boolean => {
  if (value === null) {
    return true;
  } else if (typeof value !== 'number' && value === '') {
    return true;
  } else if (typeof value === 'undefined' || value === undefined) {
    return true;
  } else if (value !== null && typeof value === 'object' && !Object.keys(value).length) {
    return true;
  } else {
    return false;
  }
};

export type ArrayElement<A> = A extends readonly (infer T)[] ? T : never;
type DeepWriteable<T> = {-readonly [P in keyof T]: DeepWriteable<T[P]>};
type Cast<X, Y> = X extends Y ? X : Y;
type FromEntries<T> = T extends [infer Key, any][]
  ? {[K in Cast<Key, string>]: Extract<ArrayElement<T>, [K, any]>[1]}
  : {[key in string]: any};

export type FromEntriesWithReadOnly<T> = FromEntries<DeepWriteable<T>>;

declare global {
  interface ObjectConstructor {
    fromEntries<T>(obj: T): FromEntriesWithReadOnly<T>;
  }
}

function hashStringWithSalt(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, `sha512`).toString(`hex`);
}

export async function hashPasswordWithSubtle(password: string, salt: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hash = await subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hash));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

export interface DynamicObject {
  [key: string]: any;
}

export function asPath(path: string) {
  return '/' + config.apiVersion + path;
}

export {hashStringWithSalt};
export function hashMD5({s}: {s}) {
  return crypto.createHash('md5').update(s).digest('hex');
}
export function generateToken() {
  const token = crypto.randomBytes(32).toString('hex');
  return token;
}

// AES-256 needs exactly 32 key bytes. PASSWORD_STORAGE_ENCRYPTION_KEY is a secret
// string of arbitrary length (generators commonly emit 40/44/48 characters), so any
// length other than 32 is folded down with SHA-256 rather than rejected — rejecting
// meant every encryptPassword/decryptPassword call threw at request time.
//
// The exactly-32-character case keeps the original raw-UTF-8 bytes so data already
// stored under such a key still decrypts. Changing the key's *value* makes previously
// stored data unreadable unless the old value stays in PASSWORD_STORAGE_ENCRYPTION_KEYS_PREVIOUS.
function keyBytes(key: string): Uint8Array {
  const raw = Buffer.from(key, 'utf8');
  if (raw.length === 32) {
    return new Uint8Array(raw);
  }

  return new Uint8Array(crypto.createHash('sha256').update(raw).digest());
}

/**
 * The storage keys, primary first, then the read-only ones kept after a change of key (SEC-2), the
 * way `verifyWithRing` keeps previous sign-in secrets. Writes always use the primary.
 */
function storageKeys(): string[] {
  const primary = config.passwordStorageEncryptionKey;
  if (!primary) {
    throw new Error('PASSWORD_STORAGE_ENCRYPTION_KEY is not set.');
  }
  return [primary, ...(config.passwordStorageEncryptionKeysPrevious || [])].filter(
    (key, index, all) => !!key && all.indexOf(key) === index,
  );
}

/**
 * The name a stored value carries of the key it was written with (`k`), so a read after a change of
 * key goes straight to the right one. A hash prefix: it tells nothing about the key itself.
 */
export function storageKeyId(key: string): string {
  return crypto.createHash('sha256').update(`kindredly-storage-key:${key}`).digest('hex').slice(0, 8);
}

export type StoredEncryptedValue = {iv: string; encryptedData: string; k?: string};

export function encryptPassword(str: string): StoredEncryptedValue | null {
  if (!str) return null;

  const [primary] = storageKeys();
  const iv = Uint8Array.from(crypto.randomBytes(16));

  const cipher = crypto.createCipheriv('aes-256-cbc', keyBytes(primary), iv);

  let encryptedData = cipher.update(str, 'utf8', 'hex');
  encryptedData += cipher.final('hex');

  return {iv: Buffer.from(iv).toString('hex'), encryptedData, k: storageKeyId(primary)};
}

function decryptWith(key: string, pwdInfo: StoredEncryptedValue): string | null {
  try {
    const iv = Uint8Array.from(Buffer.from(pwdInfo.iv, 'hex'));
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBytes(key), iv);
    const bytes = Buffer.concat([decipher.update(Buffer.from(pwdInfo.encryptedData, 'hex')), decipher.final()]);
    const text = bytes.toString('utf8');
    // AES-CBC has no check of its own. A wrong key fails the padding check 255 times in 256; the
    // rest give random bytes, which are almost never valid UTF-8, and every stored value is text.
    return Buffer.from(text, 'utf8').equals(bytes) ? text : null;
  } catch {
    return null;
  }
}

/**
 * A stored value and the key that opened it: the one it names first, then each key in turn, so a
 * value written before a change of key (with no name) still opens. Throws when none does.
 */
export function readStoredValue(pwdInfo: StoredEncryptedValue): {value: string; keyId: string; primary: boolean} {
  const keys = storageKeys();
  const named = pwdInfo.k ? keys.filter((key) => storageKeyId(key) === pwdInfo.k) : [];
  for (const key of [...named, ...keys.filter((key) => !named.includes(key))]) {
    const value = decryptWith(key, pwdInfo);
    if (value !== null) return {value, keyId: storageKeyId(key), primary: key === keys[0]};
  }
  throw new Error('The stored value does not open with any storage key');
}

export function decryptPassword(pwdInfo: StoredEncryptedValue) {
  if (!pwdInfo) return null;
  return readStoredValue(pwdInfo).value;
}

// export function encryptPasswordx(str: string) {
//   if (!str) return null;
//   const key = config.passwordStorageEncryptionKey;
//   // check key length
//   if (key.length != 32) {
//     throw new Error("Invalid key length:" + key.length);
//   }
//   const iv = crypto.randomBytes(16);

//   const cipher = crypto.createCipheriv(
//     'aes-256-cbc',
//     Buffer.from(key, 'utf8'),
//     iv
//   );

//   let encryptedData = cipher.update(str, "utf-8", "hex");
//   encryptedData += cipher.final("hex");
//   return { iv: iv.toString("hex"), encryptedData: encryptedData };
// }

// export function decryptPasswordx(pwdInfo: { iv: string; encryptedData: string; }) {
//   if (!pwdInfo) return null;
//   const iv = pwdInfo.iv;
//   const encryptedData = pwdInfo.encryptedData;
//   const key = config.passwordStorageEncryptionKey;
//   const decipher = crypto.createDecipheriv(
//     "aes-256-cbc",
//     Buffer.from(key),
//     Buffer.from(iv, "hex")
//   );

//   let decryptedData = decipher.update(encryptedData, "hex", "utf-8");
//   decryptedData += decipher.final("utf-8");
//   return decryptedData;
// }
