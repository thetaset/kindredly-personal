import {
  categoryAChildMayDispute,
  categoryRuleTarget,
  mayCheckCategory,
  pageBlockMatches,
  pageRuleMatches,
  pageRuleTarget,
} from '../src/restrictions/categoryCheck';

describe('one page is one page', () => {
  it('keeps the query, so one YouTube video is not every video', () => {
    expect(pageRuleTarget('https://www.youtube.com/watch?v=aBc123&t=40s&list=PL9')).toBe('youtube.com/watch?v=aBc123');
    expect(pageRuleMatches('youtube.com/watch?v=aBc123', 'https://m.youtube.com/watch?v=aBc123&t=9')).toBe(true);
    expect(pageRuleMatches('youtube.com/watch?v=aBc123', 'https://www.youtube.com/watch?v=OTHER')).toBe(false);
    expect(pageRuleMatches('youtube.com/watch?v=aBc123', 'https://www.youtube.com/watch')).toBe(false);
  });

  it('does not cover pages under it, or another site ending the same way', () => {
    expect(pageRuleMatches('khanacademy.org/math', 'https://www.khanacademy.org/math/')).toBe(true);
    expect(pageRuleMatches('khanacademy.org/math', 'https://www.khanacademy.org/math/games')).toBe(false);
    expect(pageRuleMatches('khanacademy.org/math', 'https://notkhanacademy.org/math')).toBe(false);
  });

  it('reads the same page with tracking tags, or its query in another order, as the same page', () => {
    expect(pageRuleMatches('example.com/a?x=1&y=2', 'https://example.com/a?y=2&utm_source=mail&x=1#top')).toBe(true);
    expect(pageRuleMatches('example.com/a?x=1', 'https://example.com/a?x=2')).toBe(false);
  });

  it('a block on it holds when something is added to the address, and still covers no other page', () => {
    const video = 'youtube.com/watch?v=aBc123';
    expect(pageBlockMatches(video, 'https://m.youtube.com/watch?v=aBc123&t=9')).toBe(true);
    expect(pageBlockMatches(video, 'https://youtu.be/aBc123')).toBe(true);
    expect(pageBlockMatches(video, 'https://www.youtube.com/watch?v=OTHER')).toBe(false);
    // The case of a video's id is part of it; the case of a path is not a way round a block.
    expect(pageBlockMatches(video, 'https://www.youtube.com/watch?v=abc123')).toBe(false);
    expect(pageBlockMatches('example.com/a?id=5', 'https://www.example.com/A/?x=1&id=5')).toBe(true);
    expect(pageBlockMatches('example.com/a?id=5', 'https://example.com/a?id=50')).toBe(false);
    expect(pageBlockMatches('example.com/a?id=5', 'https://example.com/a/b?id=5')).toBe(false);
    // A front page is one page, not its site.
    expect(pageBlockMatches('example.com', 'https://www.example.com/')).toBe(true);
    expect(pageBlockMatches('example.com', 'https://example.com/news')).toBe(false);
    expect(pageBlockMatches('', 'https://example.com')).toBe(false);
  });

  it('is nothing for an address that is not a web page', () => {
    for (const url of ['', 'TIMEREQ_2026-12-28 14:00', 'android:com.game', 'internal:/item/1', 'about:blank']) {
      expect(pageRuleTarget(url)).toBeNull();
    }
  });
});

describe('how much a correction covers', () => {
  it('is the page unless a whole site was asked for', () => {
    expect(categoryRuleTarget('https://www.khanacademy.org/math/algebra', 'page')).toEqual({
      targetKind: 'page', targetValue: 'khanacademy.org/math/algebra', scope: 'specific',
    });
    expect(categoryRuleTarget('https://www.khanacademy.org/math/algebra', 'site')).toEqual({
      targetKind: 'domain', targetValue: 'khanacademy.org', scope: 'site',
    });
  });

  it('is never a whole site where the pages differ, whatever was asked for', () => {
    for (const url of [
      'https://www.youtube.com/watch?v=abc',
      'https://www.youtube.com/shorts/abc',
      'https://www.google.com/search?q=algebra',
      'https://docs.google.com/document/d/1',
    ]) {
      expect(categoryRuleTarget(url, 'site')?.scope).toBe('specific');
    }
  });
});

describe('when a child may say the category is wrong', () => {
  const base = {
    reasonCode: 'time-exceeded' as const,
    url: 'https://www.youtube.com/watch?v=abc',
    limitConditions: [{ type: 'eduValue' as const, values: ['eduval_fun', 'eduval_junk'] }],
    pageCategory: 'eduval_fun',
  };

  it('is when a limit on that category ran out', () => {
    expect(categoryAChildMayDispute(base)).toBe('eduval_fun');
    expect(categoryAChildMayDispute({ ...base, pageCategory: 'eduval_junk' })).toBe('eduval_junk');
    // The device doesn't know the page's category: the limit's own is the one on screen.
    expect(categoryAChildMayDispute({ ...base, pageCategory: null })).toBe('eduval_fun');
  });

  it('is not when another category would still be held', () => {
    expect(categoryAChildMayDispute({ ...base, limitConditions: [] })).toBeNull();
    expect(categoryAChildMayDispute({ ...base, limitConditions: [{ type: 'attribute', values: ['video'] }] })).toBeNull();
    expect(categoryAChildMayDispute({ ...base, limitConditions: [{ type: 'eduValue', values: ['eduval_educational'] }] })).toBeNull();
  });

  it('is not for a schedule, a front page, or time with no page', () => {
    expect(categoryAChildMayDispute({ ...base, reasonCode: 'out-of-time-range' })).toBeNull();
    expect(categoryAChildMayDispute({ ...base, url: 'https://www.youtube.com/' })).toBeNull();
    expect(categoryAChildMayDispute({ ...base, url: null })).toBeNull();
  });
});

describe('when the AI may look', () => {
  const details = { url: 'https://www.youtube.com/watch?v=abc', reasonCode: 'time-exceeded' as const, wrongCategory: true };

  it('is only when the child said so, and no parent set the category', () => {
    expect(mayCheckCategory(details)).toBe(true);
    expect(mayCheckCategory({ ...details, wrongCategory: false })).toBe(false);
    expect(mayCheckCategory({ ...details, wrongCategory: undefined })).toBe(false);
    expect(mayCheckCategory({ ...details, categorySetByParent: true })).toBe(false);
    expect(mayCheckCategory({ ...details, url: undefined })).toBe(false);
  });
});
