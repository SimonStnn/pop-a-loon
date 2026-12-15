import fetchMock from 'jest-fetch-mock';

const mockClear = jest.fn(async () => undefined);
const mockRemove = jest.fn(async () => undefined);

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: {
    storage: {
      sync: {
        get: jest.fn(async (key: string) => ({ [key]: 'token' })),
        clear: mockClear,
      },
      local: { remove: mockRemove },
    },
  },
}));

import remote from '@/remote';

fetchMock.enableMocks();

test('account deletion clears all local spawn and rate-limit state', async () => {
  fetchMock.mockResponseOnce(JSON.stringify({ id: 'user', count: 0 }));

  await remote.deleteUser('token');

  expect(mockClear).toHaveBeenCalledTimes(1);
  expect(mockRemove).toHaveBeenCalledWith('pendingRecoveryCode');
  expect(mockRemove).toHaveBeenCalledWith('spawnSchedule');
  expect(mockRemove).toHaveBeenCalledWith('pendingSpawnToken');
  expect(mockRemove).toHaveBeenCalledWith('lastSpawn');
  expect(mockRemove).toHaveBeenCalledWith('spawnTimeout');
});
