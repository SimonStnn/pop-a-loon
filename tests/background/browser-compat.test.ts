const mockBrowser: any = {
  idle: undefined,
  action: {},
};

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: mockBrowser,
}));

import {
  getIdleState,
  selectInjectableTab,
  setBadgeColors,
} from '@/background/browser-compat';

beforeEach(() => {
  mockBrowser.idle = undefined;
  mockBrowser.action = {};
});

test('missing idle API uses the active-tab fallback', async () => {
  await expect(getIdleState(300)).resolves.toBe('active');
});

test('native idle state is preserved and idle errors fall back safely', async () => {
  mockBrowser.idle = { queryState: jest.fn(async () => 'locked') };
  await expect(getIdleState(300)).resolves.toBe('locked');

  mockBrowser.idle.queryState.mockRejectedValue(new Error('unsupported'));
  await expect(getIdleState(300)).resolves.toBe('active');
});

test('badge color APIs are optional', async () => {
  const background = jest.fn(async () => undefined);
  mockBrowser.action.setBadgeBackgroundColor = background;
  await expect(setBadgeColors('#fff', '#000')).resolves.toBeUndefined();
  expect(background).toHaveBeenCalledWith({ color: '#fff' });

  const text = jest.fn(async () => undefined);
  mockBrowser.action.setBadgeTextColor = text;
  await setBadgeColors('#fff', '#000');
  expect(text).toHaveBeenCalledWith({ color: '#000' });
});

test('tab selection rejects empty and non-HTTP lists', () => {
  expect(selectInjectableTab([])).toBeUndefined();
  expect(
    selectInjectableTab([
      { id: 1, url: 'chrome://extensions' },
      { id: 2, url: 'about:blank' },
      { id: 3 },
    ] as any)
  ).toBeUndefined();

  expect(
    selectInjectableTab([{ id: 4, url: 'https://example.com' }] as any)?.id
  ).toBe(4);
});
