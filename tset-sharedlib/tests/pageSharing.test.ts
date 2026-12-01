import { categorySourceOf, MAX_SHARED_TEXT_CHARS, shareableAddress, sharedPageFrom } from '../src/classifiers/pageSharing';

// CLS-19: which pages a device may send, applied on the device and again on the server.
describe('shareableAddress', () => {
  it.each([
    ['https://www.youtube.com/watch?v=abc123', 'https://www.youtube.com/watch?v=abc123'],
    ['https://www.youtube.com/@crashcourse', 'https://www.youtube.com/@crashcourse'],
    ['https://en.wikipedia.org/wiki/Maar#History', 'https://en.wikipedia.org/wiki/Maar'],
    ['https://example.com/a?utm_source=x&fbclid=y&page=2', 'https://example.com/a?page=2'],
    ['https://example.com/a?fbclid=IwAR0abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG', 'https://example.com/a'],
  ])('keeps %s', (url, expected) => {
    expect(shareableAddress(url)).toBe(expected);
  });

  it.each([
    ['ftp://example.com/file'],
    ['https://mail.google.com/mail/u/0/#inbox'],
    ['https://docs.google.com/document/d/1abc/edit'],
    ['https://discord.com/channels/123/456'],
    ['https://accounts.example.com/settings'],
    ['https://app.slack.com/client/T1'],
    ['https://example.com/reset?token=abc'],
    ['https://example.com/welcome?email=kid%40example.com'],
    ['https://example.com/x?ref=friend@example.com'],
    ['https://example.com/x?id=0123456789abcdef0123456789abcdef01'],
    ['https://example.com/users/kid@example.com'],
    ['https://www.youtube.com/results?search_query=my+school+name'],
    ['https://www.bing.com/search?q=where+do+i+live'],
    ['https://user:pass@example.com/'],
    ['not a url'],
  ])('leaves out %s', (url) => {
    expect(shareableAddress(url)).toBeNull();
  });
});

describe('sharedPageFrom', () => {
  const page = { url: 'https://www.example.com/lesson', title: ' Fractions ', description: 'A lesson', text: 'Halves   and quarters', eduValue: 'eduval_educational' };

  it('keeps only the address, title, description, text, Category and its source', () => {
    expect(sharedPageFrom({ ...page, categoryFrom: 'library', userId: 'u1', visitedAt: 1, deviceId: 'd1' })).toEqual({
      url: 'https://www.example.com/lesson',
      title: 'Fractions',
      description: 'A lesson',
      text: 'Halves and quarters',
      eduValue: 'eduval_educational',
      categoryFrom: 'library',
    });
  });

  it('says whose answer the Category was', () => {
    expect(categorySourceOf({ srcType: 'classifier', srcId: 'mbert' })).toBe('classifier');
    expect(categorySourceOf({ srcType: 'metadata', itemId: 'item-1' })).toBe('library');
    expect(categorySourceOf({ srcType: 'made-up' })).toBeNull();
    expect(categorySourceOf(undefined)).toBeNull();
    expect(sharedPageFrom({ ...page, categoryFrom: 'made-up' })?.categoryFrom).toBeNull();
  });

  it('leaves out a signed-in page, even when the Sign out link is past the kept text', () => {
    expect(sharedPageFrom({ ...page, text: `${'word '.repeat(MAX_SHARED_TEXT_CHARS)} Sign out` })).toBeNull();
    expect(sharedPageFrom({ ...page, text: 'Welcome back · Log out' })).toBeNull();
  });

  it('leaves out an empty page and a personal address', () => {
    expect(sharedPageFrom({ ...page, title: '', text: '' })).toBeNull();
    expect(sharedPageFrom({ ...page, url: 'https://mail.google.com/' })).toBeNull();
  });

  it('cuts long text and drops an unknown Category', () => {
    const shared = sharedPageFrom({ ...page, text: 'a'.repeat(MAX_SHARED_TEXT_CHARS + 50), eduValue: 'eduval_made_up' });
    expect(shared?.text.length).toBe(MAX_SHARED_TEXT_CHARS);
    expect(shared?.eduValue).toBeNull();
  });
});

// HAT-1425: the kinds of page that reached production although the rule should have left them out.
const lesson = {
  url: 'https://www.example.org/lessons/fractions',
  title: 'Adding fractions',
  description: 'A lesson on adding fractions',
  text: 'To add fractions with the same denominator, add the numerators.',
  eduValue: 'eduval_educational',
  categoryFrom: 'classifier',
};

describe('pages that reached production although they should not have (HAT-1425)', () => {
  it('keeps an ordinary page', () => {
    expect(sharedPageFrom(lesson)?.url).toBe('https://www.example.org/lessons/fractions');
  });

  it("leaves out a search engine's pages, which show the signed-in account, but keeps its other services", () => {
    expect(sharedPageFrom({ ...lesson, url: 'https://www.google.com/', text: 'Google Account: Sam Lee' })).toBeNull();
    expect(shareableAddress('https://www.bing.com/')).toBeNull();
    expect(shareableAddress('https://translate.google.com/')).toBe('https://translate.google.com/');
  });

  it("leaves out a machine on the person's own network", () => {
    for (const url of ['http://127.0.0.1:7878/', 'http://localhost:3031/app', 'http://192.168.1.20/', 'http://printer.local/', 'http://[::1]/']) {
      expect(shareableAddress(url)).toBeNull();
    }
  });

  it("leaves out sign-in, account and admin pages, and Kindredly's own", () => {
    expect(shareableAddress('https://kindredly.ai/admin.html')).toBeNull();
    expect(shareableAddress('https://platform.claude.com/oauth/code/success')).toBeNull();
    expect(shareableAddress('https://shop.example.com/account/orders')).toBeNull();
    expect(shareableAddress('https://example.com/sign-in')).toBeNull();
    expect(shareableAddress('https://example.com/accounting-basics')).toBe('https://example.com/accounting-basics');
  });

  it('takes email addresses out of what it keeps, but not a YouTube handle', () => {
    expect(sharedPageFrom({ ...lesson, text: 'Questions? Write to sam.lee@example.com today.' })?.text).toBe('Questions? Write to [email] today.');
    expect(sharedPageFrom({ ...lesson, description: 'help@example.org' })?.description).toBe('[email]');
    expect(sharedPageFrom({ ...lesson, text: 'Go to channel @kurzgesagt' })?.text).toBe('Go to channel @kurzgesagt');
  });
});
