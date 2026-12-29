import { initalConfig } from '@/const';

const welcomeTab = 42;
const otherTab = 7;

const alarms = new Map<string, number>();
const stored: Record<string, any> = {};
const event = () => ({ addListener: jest.fn(), removeListener: jest.fn() });
const area = {
  get: jest.fn(async (key: string) => ({ [key]: stored[key] })),
  set: jest.fn(async (items: object) => void Object.assign(stored, items)),
  remove: jest.fn(async (key: string) => void delete stored[key]),
};
const openTabs = new Set<number>();
/** The content script ran and its result is not read yet. */
let ranScript = false;

const browserMock = {
  runtime: {
    getURL: (path: string) => path,
    onMessage: event(),
    onStartup: event(),
    onInstalled: event(),
    reload: jest.fn(),
    sendMessage: jest.fn(async () => undefined),
  },
  tabs: {
    onRemoved: event(),
    create: jest.fn(async () => {
      openTabs.add(welcomeTab);
      return { id: welcomeTab };
    }),
    get: jest.fn(async (id: number) => {
      if (!openTabs.has(id)) throw new Error('No tab');
      return { id };
    }),
    query: jest.fn(async () => [{ id: otherTab }]),
  },
  // Scheduled balloons go to the active tab of a window that is not
  // minimized, and only when its page is visible.
  windows: {
    getAll: jest.fn(async () => [
      { state: 'normal', tabs: [{ id: otherTab, active: true }] },
    ]),
  },
  scripting: {
    // Like the browser: the injected file's own result is undefined. The
    // probe before it reads 'visible', the call after it the script's result.
    executeScript: jest.fn(
      async (details: { files?: string[]; args?: unknown[] }) => {
        if (details.files) {
          ranScript = true;
          return [{ result: undefined }];
        }
        const result = ranScript ? 'spawned' : 'visible';
        ranScript = false;
        return [{ result }];
      }
    ),
  },
  idle: { queryState: jest.fn(async () => 'active') },
  action: {
    setBadgeText: jest.fn(),
    setBadgeBackgroundColor: jest.fn(),
    setBadgeTextColor: jest.fn(),
  },
  alarms: {
    onAlarm: event(),
    create: jest.fn(
      async (name: string, info: { when: number }) =>
        void alarms.set(name, info.when)
    ),
    clear: jest.fn(async (name: string) => alarms.delete(name)),
    clearAll: jest.fn(async () => alarms.clear()),
  },
  storage: { sync: area, local: area },
};
jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: browserMock,
}));

const remote = {
  isAvailable: jest.fn(),
  NewUser: jest.fn(),
  getSelf: jest.fn(),
  getConfiguration: jest.fn(),
  getSpawnToken: jest.fn(),
  incrementCount: jest.fn(),
};
jest.mock('@/remote', () => ({
  __esModule: true,
  default: remote,
  AuthenticationError: class extends Error {},
}));

const lastListener = (e: { addListener: jest.Mock }) =>
  e.addListener.mock.calls.at(-1)![0];

/** Start the background and get the handlers it registered. */
const startBackground = async () => {
  jest.isolateModules(() => {
    require('@/background/background');
  });
  const onInstalled = browserMock.runtime.onInstalled.addListener.mock.calls;
  return {
    install: async () => {
      // The second onInstalled listener opens the welcome page.
      await onInstalled[onInstalled.length - 1][0]({ reason: 'install' });
      await jest.advanceTimersByTimeAsync(600);
    },
    message: (message: object, tabId?: number) =>
      lastListener(browserMock.runtime.onMessage)(
        message,
        tabId === undefined ? {} : { tab: { id: tabId } }
      ),
    closeTab: async (tabId: number) => {
      openTabs.delete(tabId);
      await lastListener(browserMock.tabs.onRemoved)(tabId);
    },
  };
};

const sentToWelcomePage = () =>
  browserMock.runtime.sendMessage.mock.calls.some(
    ([m]: any) => m.action === 'onboardingSpawn'
  );

describe('onboarding', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation();
    jest.clearAllMocks();
    alarms.clear();
    openTabs.clear();
    for (const key of Object.keys(stored)) delete stored[key];
    Object.assign(stored, { token: 'token', loglevel: 5 });
    remote.isAvailable.mockResolvedValue(true);
    remote.getSelf.mockResolvedValue({ id: '1', count: 0 });
    remote.getConfiguration.mockResolvedValue(initalConfig);
    // A new user's first balloon may spawn right away.
    remote.getSpawnToken.mockImplementation(async () => ({
      serverTime: Date.now(),
      spawnToken: 'spawn-token',
      balloonType: 'default',
      spawnAt: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000,
    }));
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('a new install opens the welcome page and holds the balloon', async () => {
    const bg = await startBackground();
    await bg.install();

    expect(browserMock.tabs.create).toHaveBeenCalledWith({
      url: 'welcome.html',
    });
    expect(stored.onboarding).toMatchObject({
      ready: false,
      tabId: welcomeTab,
    });
    expect(browserMock.scripting.executeScript).not.toHaveBeenCalled();
    expect(stored.spawnSchedule.spawned).toBe(false);
  });

  test('an update does not open the welcome page', async () => {
    await startBackground();
    const onInstalled = browserMock.runtime.onInstalled.addListener.mock.calls;
    await onInstalled[onInstalled.length - 1][0]({ reason: 'update' });

    expect(browserMock.tabs.create).not.toHaveBeenCalled();
    expect(stored.onboarding).toBeUndefined();
  });

  test('"I\'m ready" sends the balloon and its token to the welcome tab only', async () => {
    const bg = await startBackground();
    await bg.install();
    await bg.message({ action: 'onboardingReady' }, welcomeTab);

    expect(sentToWelcomePage()).toBe(true);
    expect(browserMock.scripting.executeScript).not.toHaveBeenCalled();
    expect(await bg.message({ action: 'getSpawnToken' }, otherTab)).toBe(
      undefined
    );
    expect(await bg.message({ action: 'getSpawnToken' }, welcomeTab)).toEqual({
      spawnToken: 'spawn-token',
      balloonType: 'default',
    });
  });

  test('another try sends the same balloon again', async () => {
    const bg = await startBackground();
    await bg.install();
    await bg.message({ action: 'onboardingReady' }, welcomeTab);
    await bg.message({ action: 'getSpawnToken' }, welcomeTab);
    await bg.message({ action: 'onboardingReady' }, welcomeTab);

    expect(remote.getSpawnToken).toHaveBeenCalledTimes(1);
    expect(await bg.message({ action: 'getSpawnToken' }, welcomeTab)).toEqual({
      spawnToken: 'spawn-token',
      balloonType: 'default',
    });
  });

  test('the first pop ends the onboarding', async () => {
    remote.incrementCount.mockResolvedValue({ count: 1 });
    const bg = await startBackground();
    await bg.install();
    await bg.message({ action: 'onboardingReady' }, welcomeTab);
    await bg.message(
      { action: 'incrementCount', type: 'default', spawnToken: 'spawn-token' },
      welcomeTab
    );

    expect(stored.onboarding).toBeUndefined();
  });

  test('closing the welcome page lets the balloon spawn while browsing', async () => {
    const bg = await startBackground();
    await bg.install();
    await bg.closeTab(welcomeTab);

    expect(stored.onboarding).toBeUndefined();
    expect(browserMock.scripting.executeScript).toHaveBeenCalledWith(
      expect.objectContaining({ target: { tabId: otherTab } })
    );
  });

  test('a welcome page that is gone no longer holds balloons', async () => {
    stored.onboarding = { ready: false, tabId: 99, startedAt: Date.now() };
    const bg = await startBackground();
    await jest.advanceTimersByTimeAsync(600);
    void bg;

    expect(stored.onboarding).toBeUndefined();
    expect(browserMock.scripting.executeScript).toHaveBeenCalled();
  });

  test('a welcome page open for over an hour no longer holds balloons', async () => {
    openTabs.add(welcomeTab);
    stored.onboarding = {
      ready: false,
      tabId: welcomeTab,
      startedAt: Date.now() - 61 * 60 * 1000,
    };
    await startBackground();
    await jest.advanceTimersByTimeAsync(600);

    expect(stored.onboarding).toBeUndefined();
    expect(browserMock.scripting.executeScript).toHaveBeenCalled();
  });

  describe('without consent', () => {
    beforeEach(() => {
      delete stored.token;
      remote.NewUser.mockResolvedValue({ token: 'new-token' });
    });
    const serverCalls = () =>
      Object.values(remote).flatMap((method) => method.mock.calls).length;
    const agree = (bg: Awaited<ReturnType<typeof startBackground>>) => {
      stored.consentedAt = Date.now();
      return bg.message({ action: 'consentGiven' }, welcomeTab);
    };

    test('a new install does not contact the server', async () => {
      const bg = await startBackground();
      await bg.install();
      await bg.closeTab(welcomeTab);
      await jest.advanceTimersByTimeAsync(5 * 60 * 1000);

      expect(serverCalls()).toBe(0);
      expect(stored.token).toBeUndefined();
      expect([...alarms.keys()]).toEqual([]);
    });

    test('agreeing creates one account and sends the first balloon', async () => {
      const bg = await startBackground();
      await bg.install();
      expect(await agree(bg)).toBe(true);
      await bg.message({ action: 'onboardingReady' }, welcomeTab);

      expect(remote.NewUser).toHaveBeenCalledTimes(1);
      expect(stored.token).toBe('new-token');
      expect(sentToWelcomePage()).toBe(true);
    });

    test('agreeing while the background is still starting works', async () => {
      const bg = await startBackground();
      // The start-up run and the consent message overlap.
      const start = jest.advanceTimersByTimeAsync(500);
      const agreed = agree(bg);
      await start;
      await jest.advanceTimersByTimeAsync(600);

      expect(await agreed).toBe(true);
      expect(remote.NewUser).toHaveBeenCalledTimes(1);
    });

    test('agreeing without a connection reports it and tries again', async () => {
      remote.isAvailable.mockResolvedValue(false);
      const bg = await startBackground();
      await bg.install();

      expect(await agree(bg)).toBe(false);
      expect(remote.NewUser).not.toHaveBeenCalled();
      expect(alarms.has('restart')).toBe(true);
    });

    test('a lost token leads to recovery, not to a consent question', async () => {
      stored.accountInitialized = true;
      const bg = await startBackground();
      await bg.install();

      expect(remote.getSelf).toHaveBeenCalled();
      expect(remote.NewUser).not.toHaveBeenCalled();
    });
  });
});
