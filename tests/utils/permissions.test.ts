const mockBrowser: any = {
  runtime: { getManifest: jest.fn(() => ({ host_permissions: [] })) },
  permissions: { contains: jest.fn(async () => true) },
  storage: { sync: {}, local: {} },
};

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: mockBrowser,
}));

import { hasAllHostPermissions } from '@/utils';

beforeEach(() => {
  mockBrowser.runtime.getManifest.mockReturnValue({ host_permissions: [] });
  mockBrowser.permissions.contains.mockClear();
});

test('allows extensions without host permissions', async () => {
  await expect(hasAllHostPermissions()).resolves.toBe(true);
  expect(mockBrowser.permissions.contains).not.toHaveBeenCalled();
});

test('requires every declared origin rather than a partial grant', async () => {
  const origins = ['https://*/*', 'http://*/*'];
  mockBrowser.runtime.getManifest.mockReturnValue({
    host_permissions: origins,
  });
  mockBrowser.permissions.contains.mockResolvedValue(false);

  await expect(hasAllHostPermissions()).resolves.toBe(false);
  expect(mockBrowser.permissions.contains).toHaveBeenCalledWith({ origins });
});
