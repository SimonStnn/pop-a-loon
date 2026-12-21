import { initalConfig } from '@/const';

const alarms = new Map<string, number>();
const stored: Record<string, unknown> = {};
const event = () => ({ addListener: jest.fn(), removeListener: jest.fn() });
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
    tabs: { onRemoved: event(), create: jest.fn(), get: jest.fn() },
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
