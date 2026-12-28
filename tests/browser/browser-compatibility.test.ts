const mockBrowser: any = {
  idle: undefined,
  action: {},
};

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: mockBrowser,
}));

import {
  BrowserCompatibility,
  ChromeBrowserCompatibility,
  FirefoxBrowserCompatibility,
  SafariBrowserCompatibility,
} from '@/browser/browser-compatibility';

beforeEach(() => {
  mockBrowser.idle = undefined;
  mockBrowser.action = {};
  delete process.env.SAFARI_APP_STORE_URL;
});

test('Safari uses the active-tab idle fallback', async () => {
  await expect(
    new SafariBrowserCompatibility().getIdleState(300)
  ).resolves.toBe('active');
});

test('Chrome preserves native idle state and falls back on errors', async () => {
  const compatibility = new ChromeBrowserCompatibility();
  mockBrowser.idle = { queryState: jest.fn(async () => 'locked') };
  await expect(compatibility.getIdleState(300)).resolves.toBe('locked');

  mockBrowser.idle.queryState.mockRejectedValue(new Error('unsupported'));
  await expect(compatibility.getIdleState(300)).resolves.toBe('active');
});

test('badge color and count behavior is encapsulated per browser', async () => {
  const background = jest.fn(async () => undefined);
  const text = jest.fn(async () => undefined);
  mockBrowser.action.setBadgeBackgroundColor = background;
  mockBrowser.action.setBadgeTextColor = text;
  mockBrowser.action.setBadgeText = jest.fn(async () => undefined);

  const chrome = new ChromeBrowserCompatibility();
  await chrome.setBadgeColors('#fff', '#000');
  await chrome.setBadgeNumber('12');
  expect(background).toHaveBeenCalledWith({ color: '#fff' });
  expect(text).toHaveBeenCalledWith({ color: '#000' });
  expect(mockBrowser.action.setBadgeText).toHaveBeenCalledWith({ text: '12' });

  const safari = new SafariBrowserCompatibility();
  await safari.setBadgeColors('#fff', '#000');
  expect(background).toHaveBeenCalledTimes(1);
  expect(text).toHaveBeenCalledTimes(1);
});

test('Firefox falls back to browserAction', async () => {
  const setBadgeText = jest.fn(async () => undefined);
  mockBrowser.action = undefined;
  mockBrowser.browserAction = { setBadgeText };

  await new FirefoxBrowserCompatibility().setBadgeNumber('7');

  expect(setBadgeText).toHaveBeenCalledWith({ text: '7' });
});

test('review URLs are browser-specific and Safari is optional', () => {
  expect(new ChromeBrowserCompatibility().getReviewUrl()).toContain(
    'chromewebstore.google.com'
  );
  expect(new FirefoxBrowserCompatibility().getReviewUrl()).toContain(
    'addons.mozilla.org'
  );
  expect(new SafariBrowserCompatibility().getReviewUrl()).toBeUndefined();

  process.env.SAFARI_APP_STORE_URL =
    'https://apps.apple.com/app/pop-a-loon/id123';
  expect(new SafariBrowserCompatibility().getReviewUrl()).toBe(
    'https://apps.apple.com/app/pop-a-loon/id123'
  );
});

test('factory selects the requested implementation', () => {
  expect(BrowserCompatibility.create('safari').name).toBe('Safari');
  expect(BrowserCompatibility.create('firefox').name).toBe('Firefox');
  expect(BrowserCompatibility.create('chrome').name).toBe('Chrome');
});
