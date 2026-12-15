type StorageData = Record<string, any>;

let mockBrowser: any;
let mockRemote: any;
let localData: StorageData;
let syncStorage: StorageData;

function createStorage(area: StorageData) {
  return {
    get: jest.fn(async (key: string) => ({ [key]: area[key] })),
    set: jest.fn(async (values: StorageData) => {
      Object.assign(area, values);
    }),
    remove: jest.fn(async (key: string) => {
      delete area[key];
    }),
    clear: jest.fn(async () => {
      for (const key of Object.keys(area)) delete area[key];
    }),
  };
}

async function loadBackground() {
  jest.resetModules();
  jest.mock('webextension-polyfill', () => ({
    __esModule: true,
    default: mockBrowser,
  }));
  jest.mock('@/remote', () => ({
    __esModule: true,
    default: mockRemote,
    AuthenticationError: class AuthenticationError extends Error {},
  }));
  jest.mock('@/managers/log', () => ({
    __esModule: true,
    default: {
      info: jest.fn(),
      debug: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      softwarn: jest.fn(),
      softerror: jest.fn(),
      time: jest.fn(),
      timeEnd: jest.fn(),
      groupCollapsed: jest.fn(),
      groupEnd: jest.fn(),
      setLevel: jest.fn(),
      getLevel: jest.fn(() => 1),
      toLogLevelName: jest.fn(() => 'info'),
    },
  }));

  await import('@/background/background');
  await mockBrowser.runtime.onStartup.listener();
}

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  localData = {};
  syncStorage = {
    accountInitialized: true,
    token: 'jwt',
    config: {
      popVolume: 70,
      spawnRate: 1,
      fullScreenVideoSpawn: false,
      badge: { color: '#000', backgroundColor: '#fff' },
      spawnInterval: { min: 1000, max: 10000 },
    },
  };

  mockRemote = {
    isAvailable: jest.fn(async () => true),
    getSelf: jest.fn(async () => ({ id: 'user', count: 0 })),
    getConfiguration: jest.fn(async () => ({
      badge: { color: '#000', backgroundColor: '#fff' },
      spawnInterval: { min: 1000, max: 10000 },
    })),
    getSpawnToken: jest.fn(async () => ({
      spawnToken: 'spawn-token',
      balloonType: 'default',
      spawnAt: Date.now() - 1000,
      expiresAt: Date.now() + 60000,
      serverTime: Date.now(),
    })),
    availability: true,
    lastCheckedAt: Date.now(),
  };

  mockBrowser = {
    action: {
      setBadgeText: jest.fn(async () => undefined),
      setBadgeBackgroundColor: jest.fn(async () => undefined),
    },
    alarms: {
      clearAll: jest.fn(async () => undefined),
      clear: jest.fn(async () => undefined),
      create: jest.fn(async () => undefined),
      onAlarm: { addListener: jest.fn() },
    },
    runtime: {
      onMessage: {
        addListener: jest.fn((listener) => {
          mockBrowser.runtime.onMessage.listener = listener;
        }),
      },
      onStartup: {
        addListener: jest.fn((listener) => {
          mockBrowser.runtime.onStartup.listener = listener;
        }),
      },
      onInstalled: { addListener: jest.fn() },
      reload: jest.fn(),
      getURL: jest.fn((path: string) => path),
    },
    tabs: {
      query: jest.fn(async () => [{ id: 1, url: 'https://example.com' }]),
    },
    scripting: { executeScript: jest.fn(async () => undefined) },
    storage: {
      sync: createStorage(syncStorage),
      local: createStorage(localData),
    },
  };
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('persists and returns a pending token only once', async () => {
  await loadBackground();

  expect(localData.pendingSpawnToken.spawnToken).toBe('spawn-token');
  const message = { action: 'getSpawnToken' };
  const sender = { tab: { id: 1 } };

  await expect(
    mockBrowser.runtime.onMessage.listener(message, sender)
  ).resolves.toEqual({
    spawnToken: 'spawn-token',
    balloonType: 'default',
  });
  await expect(
    mockBrowser.runtime.onMessage.listener(message, sender)
  ).resolves.toBeUndefined();
  expect(localData.pendingSpawnToken).toBeUndefined();
  expect(localData.lastSpawn).toEqual(expect.any(Number));
});

test('spawns in a website tab when another window has focus', async () => {
  mockBrowser.tabs.query.mockImplementation(async (query: any) =>
    query.lastFocusedWindow
      ? [{ id: 1, url: 'chrome://settings' }]
      : [
          { id: 1, url: 'chrome://settings' },
          { id: 2, url: 'https://example.com' },
        ]
  );

  await loadBackground();

  expect(mockBrowser.scripting.executeScript).toHaveBeenCalledWith(
    expect.objectContaining({ target: { tabId: 2 } })
  );
});

test('failed injection does not record a successful spawn', async () => {
  mockBrowser.scripting.executeScript.mockRejectedValue(
    new Error('permission denied')
  );

  await loadBackground();

  expect(localData.pendingSpawnToken).toBeUndefined();
  expect(localData.lastSpawn).toBeUndefined();
  expect(localData.spawnSchedule.spawned).not.toBe(true);
});

test('worker reconstruction restores a pending token without clearing alarms', async () => {
  await loadBackground();
  expect(localData.pendingSpawnToken.spawnToken).toBe('spawn-token');

  mockRemote.isAvailable.mockResolvedValue(false);
  mockBrowser.runtime.onMessage.listener = undefined;
  await loadBackground();

  await expect(
    mockBrowser.runtime.onMessage.listener(
      { action: 'getSpawnToken' },
      { tab: { id: 1 } }
    )
  ).resolves.toEqual({
    spawnToken: 'spawn-token',
    balloonType: 'default',
  });
  expect(mockBrowser.alarms.clearAll).not.toHaveBeenCalled();
});
