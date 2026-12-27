import { buildChallengeText } from '@/popup/challenge';
import { getStoreUrl } from '@/utils';

const url = 'https://example.com/store';

describe('buildChallengeText', () => {
  test('includes the pop count, rank and store link', () => {
    expect(buildChallengeText({ count: 1234, rank: 7 }, url)).toBe(
      `I popped 1,234 balloons with Pop-a-loon and I'm #7 on the all-time leaderboard! Think you can beat me? ${url}`
    );
  });

  test('names the monthly leaderboard', () => {
    expect(
      buildChallengeText({ count: 12, rank: 3, monthly: true }, url)
    ).toContain("I'm #3 on this month's leaderboard!");
  });

  test('uses the singular for one balloon', () => {
    expect(buildChallengeText({ count: 1, rank: 900 }, url)).toContain(
      'I popped 1 balloon with'
    );
  });

  test('links to the README by default, which works for every browser', () => {
    expect(buildChallengeText({ count: 5, rank: 2 })).toMatch(
      / https:\/\/github\.com\/SimonStnn\/pop-a-loon#readme$/
    );
  });

  test('does not mention a count or rank before the first pop', () => {
    expect(buildChallengeText({ count: 0, rank: 900 }, url)).toBe(
      `I just started popping balloons with Pop-a-loon! Think you can beat me? ${url}`
    );
  });
});

describe('getStoreUrl', () => {
  const withUserAgent = (userAgent: string) =>
    jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

  afterEach(() => jest.restoreAllMocks());

  test('links to the Firefox add-on in Firefox', () => {
    withUserAgent('Mozilla/5.0 (X11; Linux) Gecko/20100101 Firefox/140.0');
    expect(getStoreUrl()).toBe(
      'https://addons.mozilla.org/firefox/addon/pop-a-loon/'
    );
  });

  test.each(['Mozilla/5.0 Chrome/140.0.0.0 Safari/537.36', 'Something else'])(
    'links to the Chrome Web Store otherwise (%s)',
    (userAgent) => {
      withUserAgent(userAgent);
      expect(getStoreUrl()).toBe(
        'https://chromewebstore.google.com/detail/pop-a-loon/pahcoancbdjmffpmfbnjablnabomdocp'
      );
    }
  );
});
