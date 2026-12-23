import {
  mockFetchResponse,
  party as mockedParty,
  user as mockedUser,
} from './__mocks__/fetch';
import remote, { RemoteRequestError } from '@/remote';

const requestBody = (call = 0) =>
  JSON.parse(fetchMock.mock.calls[call][1]!.body as string);

describe('BackendAPI', () => {
  beforeEach(() => {
    mockFetchResponse();
  });

  test('should return a response', async () => {
    const response = await remote.getStatus();
    expect(response).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('should be available', async () => {
    const response = await remote.isAvailable();
    expect(response).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const response2 = await remote.isAvailable();
    expect(response2).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // Simulate time passing
    remote['lastChecked'] = new Date(0);
    const response3 = await remote.isAvailable();
    expect(response3).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test('should return a user', async () => {
    const response = await remote.getUser(mockedUser.id);
    expect(response).toEqual(mockedUser);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('should create a recovery code', async () => {
    const response = await remote.createRecoveryCode();
    expect(response.code).toBe('ABCD-EFGH-JKLM-NPQR-STUV-WXYZ');
    expect(fetchMock.mock.calls[0][0]).toContain('/user/recovery-code');
  });

  test('should send the recovery code in the request body', async () => {
    const response = await remote.recoverAccount(
      'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ'
    );
    expect(response.token).toBe('testToken');
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/recover');
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({
      code: 'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ',
    });
  });

  describe('parties', () => {
    test('should return the party', async () => {
      const response = await remote.getParty();
      expect(response.party).toEqual(mockedParty);
      expect(fetchMock.mock.calls[0][1]!.method).toBe('GET');
    });

    test('should send the party name in the body, not the URL', async () => {
      await remote.createParty('Golden Guests');
      const [url, init] = fetchMock.mock.calls[0];
      expect(init!.method).toBe('POST');
      expect(String(url)).not.toContain('Golden');
      expect(requestBody()).toEqual({ name: 'Golden Guests' });
    });

    test('should send a rename in the body', async () => {
      await remote.renameParty('New name');
      expect(fetchMock.mock.calls[0][1]!.method).toBe('PUT');
      expect(requestBody()).toEqual({ name: 'New name' });
    });

    test('should send the invite code in the body', async () => {
      const response = await remote.joinParty(mockedParty.inviteCode);
      expect(String(fetchMock.mock.calls[0][0])).not.toContain('LOON');
      expect(requestBody()).toEqual({ code: mockedParty.inviteCode });
      expect(response.party?.name).toBe(mockedParty.name);
    });

    test('should report why joining failed', async () => {
      const error = await remote.joinParty('LOON-NOPE').catch((e) => e);
      expect(error).toBeInstanceOf(RemoteRequestError);
      expect(error.status).toBe(404);
      expect(error.serverMessage).toBe('No party with that code');
    });

    test('should leave the party by removing yourself', async () => {
      const response = await remote.removePartyMember(mockedUser.id);
      expect(response.party).toBeNull();
      expect(fetchMock.mock.calls[0][1]!.method).toBe('DELETE');
    });

    test('should remove a member by id', async () => {
      await remote.removePartyMember('abc');
      const [url, init] = fetchMock.mock.calls[0];
      expect(init!.method).toBe('DELETE');
      expect(String(url)).toContain('/party/member/abc');
    });

    test('should load the party league', async () => {
      const response = await remote.getPartyLeaderboard(10);
      expect(String(fetchMock.mock.calls[0][0])).toContain(
        '/party/leaderboard?limit=10'
      );
      expect(response.ownParty?.name).toBe(mockedParty.name);
    });

    test('should keep the username of PUT /user in the URL', async () => {
      await remote.putUser({ username: 'test' });
      expect(String(fetchMock.mock.calls[0][0])).toContain('username=test');
      expect(fetchMock.mock.calls[0][1]!.body).toBeUndefined();
    });
  });
});
