import { GOOGLE_SEARCH_DOMAINS, isGoogleDomainHost, isGoogleSearchHost } from '../src/google-search-hosts';
import { detectSearchProvider } from '../src/search-provider.utils';

/** SEC-22: Google is recognised by the domains it publishes, never by a pattern. */
describe('Google search hosts', () => {
  it('holds every domain Google lists, and nothing that is not Google', () => {
    expect(GOOGLE_SEARCH_DOMAINS.size).toBe(187);
    for (const domain of GOOGLE_SEARCH_DOMAINS) expect(domain.startsWith('google.')).toBe(true);
  });

  it('is Google Search on any country domain, with or without www', () => {
    for (const host of ['google.com', 'www.google.com', 'www.google.co.uk', 'google.de', 'GOOGLE.COM.AU', 'www.google.com.']) {
      expect(isGoogleSearchHost(host)).toBe(true);
    }
  });

  it('refuses look-alikes and Google apps', () => {
    for (const host of ['google.attacker.com', 'google.com.evil.io', 'notgoogle.com', 'google.xyz', 'docs.google.com', '', null]) {
      expect(isGoogleSearchHost(host)).toBe(false);
    }
  });

  it("counts Google's apps as Google's domains, and look-alikes as no one's", () => {
    expect(isGoogleDomainHost('docs.google.com')).toBe(true);
    expect(isGoogleDomainHost('news.google.co.uk')).toBe(true);
    expect(isGoogleDomainHost('google.attacker.com')).toBe(false);
    expect(isGoogleDomainHost('attacker.com')).toBe(false);
    expect(isGoogleDomainHost('com.au')).toBe(false);
  });

  it('a look-alike page is not a Google search', () => {
    expect(detectSearchProvider('https://google.attacker.com/search?q=dinosaurs')).toBeNull();
    expect(detectSearchProvider('https://www.google.co.uk/search?q=dinosaurs')).toMatchObject({
      id: 'google',
      pageState: 'results',
      query: 'dinosaurs',
    });
    expect(detectSearchProvider('https://docs.google.com/document/d/1')).toMatchObject({id: 'google', pageState: 'other'});
  });
});
