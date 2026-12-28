const hosts = ['https://*/*', 'http://*/*'];
let granted: string[] = [];

const browserMock = {
  runtime: { getManifest: () => ({ host_permissions: hosts }) },
  storage: { sync: {}, local: { get: async () => ({}) } },
  windows: { getAll: jest.fn() },
  tabs: { query: jest.fn() },
  permissions: {
    getAll: jest.fn(async () => ({ origins: granted })),
    contains: jest.fn(async ({ origins }: { origins: string[] }) =>
      origins.every((origin) => granted.includes(origin))
    ),
    request: jest.fn(),
  },
};
jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: browserMock,
}));

import { BrowserCompatibility } from '@/browser/browser-compatibility';
import { askOriginPermissions } from '@/utils';

beforeEach(() => {
  jest.clearAllMocks();
  granted = [];
});

describe('visible active tabs', () => {
  test('Safari never reads tabs it has no access to', async () => {
    browserMock.windows.getAll.mockResolvedValue([
      { id: 1, state: 'normal' },
      { id: 2, state: 'minimized' },
    ]);
    browserMock.tabs.query.mockResolvedValue([
      { id: 10, windowId: 1 },
      { id: 20, windowId: 2 },
      { id: 30, windowId: 3 }, // not a normal window
    ]);

    const tabs =
      await BrowserCompatibility.create('safari').getVisibleActiveTabs();

    expect(tabs.map((tab) => tab.id)).toEqual([10]);
    // Reading windows with their tabs, or tabs without a url filter, makes
    // Safari ask the user and wait.
    expect(browserMock.windows.getAll).toHaveBeenCalledWith({
      windowTypes: ['normal'],
    });
    expect(browserMock.tabs.query).toHaveBeenCalledWith({
      active: true,
      url: hosts,
    });
  });

  test.each(['chrome', 'firefox'])('%s reads them per window', async (name) => {
    browserMock.windows.getAll.mockResolvedValue([
      {
        state: 'normal',
        tabs: [
          { id: 10, active: true },
          { id: 11, active: false },
        ],
      },
      { state: 'minimized', tabs: [{ id: 20, active: true }] },
    ]);

    const tabs = await BrowserCompatibility.create(name).getVisibleActiveTabs();

    expect(tabs.map((tab) => tab.id)).toEqual([10]);
    expect(browserMock.tabs.query).not.toHaveBeenCalled();
  });
});

describe('website access', () => {
  test.each([
    ['safari', [], 'none'],
    ['safari', ['https://example.com/*'], 'some'],
    ['safari', hosts, 'all'],
    ['chrome', [], 'none'],
    ['chrome', ['https://example.com/*'], 'all'],
  ])('%s with %j is %s', async (name, origins, expected) => {
    granted = origins;
    expect(await BrowserCompatibility.create(name).getWebsiteAccess()).toBe(
      expected
    );
  });

  test('asks within the click, and survives a refusal', async () => {
    browserMock.permissions.request.mockRejectedValue(new Error('no gesture'));
    const asking = askOriginPermissions();
    // Not after an await: Safari would no longer see the click.
    expect(browserMock.permissions.request).toHaveBeenCalledWith({
      origins: hosts,
    });
    await expect(asking).resolves.toBeUndefined();
  });
});
