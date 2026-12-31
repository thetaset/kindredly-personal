import {customServerLabel} from '../src/serverLabel';

/** Which server to name when a parent's PIN fails: the custom one, never the cloud. */
describe('customServerLabel', () => {
  it('names a custom server by its host and port', () => {
    expect(customServerLabel('http://192.168.1.228:3000/v3.0')).toBe('192.168.1.228:3000');
    expect(customServerLabel('https://box.example.com/v3.0')).toBe('box.example.com');
  });

  it('names nothing for the cloud', () => {
    expect(customServerLabel('https://kindredly.ai/v3.0')).toBe('');
    expect(customServerLabel('https://api4.thetaset.com/v3.0')).toBe('');
    expect(customServerLabel('https://app.kindredly.ai/v3.0')).toBe('');
  });

  it('names nothing when there is no address to read', () => {
    expect(customServerLabel('')).toBe('');
    expect(customServerLabel(null)).toBe('');
    expect(customServerLabel(undefined)).toBe('');
    expect(customServerLabel('not a url')).toBe('');
  });
});
