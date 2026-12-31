import fs from 'fs';
import path from 'path';
import { androidShieldStringsXml } from '../src/restrictions/deviceShieldStrings';

/**
 * Android's block-screen sentences are written from the shared words (HAT-737, AND-1), never by hand.
 * After changing `deviceShieldStrings.ts`:
 *   cd tset-sharedlib && UPDATE_ANDROID_SHIELD_STRINGS=1 npx jest tests/androidShieldStrings.test.ts
 */
const XML_PATH = path.resolve(__dirname, '../../tset-client/android/companion/src/main/res/values/shield_strings.xml');

describe("Android's shield_strings.xml", () => {
  it('is what the shared words write', () => {
    const xml = androidShieldStringsXml();
    if (process.env.UPDATE_ANDROID_SHIELD_STRINGS === '1') fs.writeFileSync(XML_PATH, xml);
    expect(fs.existsSync(XML_PATH)).toBe(true);
    expect(fs.readFileSync(XML_PATH, 'utf8')).toBe(xml);
  });

  it('escapes what Android reads specially', () => {
    expect(androidShieldStringsXml()).toContain("<string name=\"shield_earn_access_detail\">Open Kindredly to see what\\'s left.</string>");
  });
});
