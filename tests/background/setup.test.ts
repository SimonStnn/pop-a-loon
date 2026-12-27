import { initalConfig } from '@/const';

const alarms = new Map<string, number>();
const stored: Record<string, unknown> = {};
const event = () => ({ addListener: jest.fn(), removeListener: jest.fn() });
type MockWindow = {
  state: string;
  tabs: { id: number; active: boolean }[];
};
const browserWindows: MockWindow[] = [];
/** What `document.visibilityState` is in each tab. */
const tabVisibility: Record<number, string> = {};
/** What the content script reports in each tab (default 'spawned'). */
const scriptResult: Record<number, string> = {};
/** Tabs where the content script ran and its result is not read yet. */
const ranScript = new Set<number>();
// Like the browser: the injected file's own result is undefined (webpack wraps
// the bundle). The background reads the result with the call that follows.
const executeScript = jest.fn(
  async (details: {
    target: { tabId: number };
    func?: unknown;
    files?: string[];
  }) => {
    const tabId = details.target.tabId;
    if (details.files) {
      ranScript.add(tabId);
      return [{ result: undefined }];
    }
    if (ranScript.delete(tabId)) {
      return [{ result: scriptResult[tabId] ?? 'spawned' }];
    }
    return [{ result: tabVisibility[tabId] ?? 'visible' }];
  }
);
const area = {
  get: jest.fn(async (key: string) => ({ [key]: stored[key] })),
  set: jest.fn(async (items: object) => void Object.assign(stored, items)),
  remove: jest.fn(async (key: string) => void delete stored[key]),
};

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: {
    runtime: {
      getURL: (path: string) => path,
      onMessage: event(),
      onStartup: event(),
      onInstalled: event(),
      reload: jest.fn(),
    },
    tabs: {
      onRemoved: event(),
      create: jest.fn(),
      get: jest.fn(),
      query: jest.fn(async () => []),
    },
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
    idle: { queryState: jest.fn(async () => 'active') },
    windows: { getAll: jest.fn(async () => browserWindows) },
    scripting: { executeScript },
  },
}));

const remote = {
  isAvailable: jest.fn(),
  getSelf: jest.fn(),
  getConfiguration: jest.fn(),
  getSpawnToken: jest.fn(),
};
jest.mock('@/remote', () => ({
  __esModule: true,
  default: remote,
  AuthenticationError: class extends Error {},
}));

const startBackground = async () => {
  jest.isolateModules(() => {
    require('@/background/background');
  });
  await jest.advanceTimersByTimeAsync(600);
};

describe('background setup', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation();
    alarms.clear();
    for (const key of Object.keys(stored)) delete stored[key];
    Object.assign(stored, { token: 'token', loglevel: 5 });
    remote.isAvailable.mockResolvedValue(true);
    remote.getSelf.mockResolvedValue({ id: '1', count: 3 });
    remote.getConfiguration.mockResolvedValue(initalConfig);
    remote.getSpawnToken.mockImplementation(async () => ({
      serverTime: Date.now(),
      spawnToken: 'spawn-token',
      balloonType: 'default',
      spawnAt: Date.now() + 5000,
      expiresAt: Date.now() + 35000,
    }));
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('leaves only the spawn alarms after a successful setup', async () => {
    stored.setupFailed = true;
    await startBackground();
    expect([...alarms.keys()].sort()).toEqual([
      'refreshSpawnToken',
      'spawnBalloon',
    ]);
    expect(stored.setupFailed).toBeUndefined();
  });

  test('keeps a restart armed while the server does not answer', async () => {
    remote.isAvailable.mockReturnValue(new Promise(() => {}));
    await startBackground();
    expect([...alarms.keys()]).toEqual(['restart']);
  });

  test('restarts even when the failure cannot be stored', async () => {
    remote.getSelf.mockRejectedValue(new Error('server error'));
    area.set.mockImplementation(async (items: object) => {
      if ('setupFailed' in items) throw new Error('disk full');
      Object.assign(stored, items);
    });
    await startBackground();
    expect([...alarms.keys()]).toEqual(['restart']);
    expect(alarms.get('restart')! - Date.now()).toBeLessThanOrEqual(60000);
  });
});

describe('scheduled spawn', () => {
  const spawnScriptRuns = () =>
    executeScript.mock.calls.filter(([details]) => !details.func).length;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'info').mockImplementation();
    alarms.clear();
    browserWindows.length = 0;
    for (const key of Object.keys(tabVisibility)) delete tabVisibility[+key];
    for (const key of Object.keys(scriptResult)) delete scriptResult[+key];
    ranScript.clear();
    executeScript.mockClear();
    area.set.mockImplementation(
      async (items: object) => void Object.assign(stored, items)
    );
    for (const key of Object.keys(stored)) delete stored[key];
    Object.assign(stored, { token: 'token', loglevel: 5 });
    remote.isAvailable.mockResolvedValue(true);
    remote.getSelf.mockResolvedValue({ id: '1', count: 3 });
    remote.getConfiguration.mockResolvedValue(initalConfig);
    // The balloon is due right away.
    remote.getSpawnToken.mockImplementation(async () => ({
      serverTime: Date.now(),
      spawnToken: 'spawn-token',
      balloonType: 'default',
      spawnAt: Date.now(),
      // Like the server: valid for 30 seconds after spawnAt.
      expiresAt: Date.now() + 30 * 1000,
    }));
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('spawns in the active tab of a visible window', async () => {
    browserWindows.push({ state: 'normal', tabs: [{ id: 1, active: true }] });
    await startBackground();
    expect(spawnScriptRuns()).toBe(1);
    expect(stored.spawnSchedule).toMatchObject({ spawned: true });
  });

  test('skips the balloon while the browser is minimized', async () => {
    browserWindows.push({
      state: 'minimized',
      tabs: [{ id: 1, active: true }],
    });
    await startBackground();
    expect(spawnScriptRuns()).toBe(0);
    expect(stored.spawnSchedule).toMatchObject({ spawned: false });
    // No retry with a token that is about to expire: the next schedule is
    // fetched when this one expires.
    expect(alarms.has('spawnBalloon')).toBe(false);
    expect(alarms.get('refreshSpawnToken')).toBe(
      (stored.spawnSchedule as { expiresAt: number }).expiresAt
    );
  });

  test('skips a hidden page and uses a visible one', async () => {
    browserWindows.push(
      { state: 'normal', tabs: [{ id: 1, active: true }] },
      { state: 'normal', tabs: [{ id: 2, active: true }] }
    );
    tabVisibility[1] = 'hidden';
    await startBackground();
    const spawnedIn = executeScript.mock.calls
      .filter(([details]) => !details.func)
      .map(([details]) => details.target.tabId);
    expect(spawnedIn).toEqual([2]);
  });

  test('spawns only once with two visible windows', async () => {
    browserWindows.push(
      { state: 'normal', tabs: [{ id: 1, active: true }] },
      { state: 'normal', tabs: [{ id: 2, active: true }] }
    );
    await startBackground();
    expect(spawnScriptRuns()).toBe(1);
    expect(stored.spawnSchedule).toMatchObject({ spawned: true });
  });

  test('tries another tab when the script could not show the balloon', async () => {
    browserWindows.push(
      { state: 'normal', tabs: [{ id: 1, active: true }] },
      { state: 'normal', tabs: [{ id: 2, active: true }] }
    );
    scriptResult[1] = 'full-screen video';
    scriptResult[2] = 'full-screen video';
    await startBackground();
    expect(spawnScriptRuns()).toBe(2);
    expect(stored.spawnSchedule).toMatchObject({ spawned: false });
  });
});

describe('badge', () => {
  const browser = require('webextension-polyfill').default;
  const action = browser.action;
  /** The message listener the background registered last. */
  const messageListener = () =>
    browser.runtime.onMessage.addListener.mock.calls.at(-1)[0];

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation();
    alarms.clear();
    for (const key of Object.keys(stored)) delete stored[key];
    Object.assign(stored, { token: 'token', loglevel: 5 });
    remote.isAvailable.mockResolvedValue(true);
    remote.getSelf.mockResolvedValue({ id: '1', count: 2500 });
    remote.getConfiguration.mockResolvedValue({ badge: initalConfig.badge });
    remote.getSpawnToken.mockImplementation(async () => ({
      serverTime: Date.now(),
      spawnToken: 'spawn-token',
      balloonType: 'default',
      spawnAt: Date.now() + 5000,
      expiresAt: Date.now() + 35000,
    }));
    action.setBadgeText.mockClear();
    action.setBadgeBackgroundColor.mockClear();
    action.setBadgeTextColor.mockClear();
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('shows the count in navy by default', async () => {
    await startBackground();
    expect(action.setBadgeText).toHaveBeenLastCalledWith({ text: '2.5k' });
    expect(action.setBadgeBackgroundColor).toHaveBeenLastCalledWith({
      color: '#1e285a',
    });
    expect(action.setBadgeTextColor).toHaveBeenLastCalledWith({
      color: '#ffffff',
    });
  });

  test('shows nothing when the badge is turned off', async () => {
    stored.config = { ...initalConfig, showBadge: false };
    await startBackground();
    expect(action.setBadgeText).toHaveBeenLastCalledWith({ text: '' });
    // A new pop does not bring it back.
    await messageListener()({ action: 'updateCounter', balloonCount: 7 }, {});
    expect(action.setBadgeText).toHaveBeenLastCalledWith({ text: '' });
  });

  test('follows the setting when the popup asks for a refresh', async () => {
    await startBackground();
    stored.config = { ...(stored.config as object), showBadge: false };
    await messageListener()({ action: 'refreshBadge' }, {});
    expect(action.setBadgeText).toHaveBeenLastCalledWith({ text: '' });

    stored.config = { ...(stored.config as object), showBadge: true };
    await messageListener()({ action: 'refreshBadge' }, {});
    expect(action.setBadgeText).toHaveBeenLastCalledWith({ text: '2.5k' });
  });
});
