// tests/fetchMock.ts
import fetchMock from 'jest-fetch-mock';
import { initalConfig, Party, RemoteResponse, User } from '@/const';

fetchMock.enableMocks();

const testToken = 'testToken';

export const user: User = {
  id: '123',
  username: 'test',
  email: '',
  count: 0,
  updatedAt: '2021-01-01T00:00:00Z',
  createdAt: '2021-01-01T00:00:00Z',
};

export const party: Party = {
  id: 'party1',
  name: 'Golden Guests',
  emoji: '🥇',
  inviteCode: 'LOON-7K3Q',
  maxMembers: 6,
  season: '2026-W51',
  seasonEndsAt: '2026-12-21T00:00:00Z',
  seasonCount: 12,
  members: [
    {
      id: user.id,
      username: 'test',
      role: 'host',
      joinedAt: '2026-12-14T00:00:00Z',
      seasonCount: 12,
    },
  ],
  createdAt: '2026-12-14T00:00:00Z',
};

const response: RemoteResponse = {
  status: {
    status: 'up',
    version: '1.0.0',
  },
  configuration: {
    ...initalConfig,
    spawnInterval: {
      min: 1000,
      max: 0.01 * 60000,
    },
  },
  user: user,
  recoveryCode: { code: 'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ' },
  count: {
    id: user.id,
    count: user.count,
    updatedAt: user.updatedAt,
  },
  leaderboard: {
    user: user,
    rank: 1,
    topUsers: [user],
  },
  popHistory: {
    history: [],
  },
  statistics: {
    totalPopped: 0,
  },
  scores: {
    scores: [
      {
        name: 'default',
        count: 123,
      },
      {
        name: 'confetti',
        count: 4,
      },
    ],
  },
  spawnToken: {
    serverTime: Date.now(),
    spawnToken: 'mockToken',
    balloonType: 'default',
    spawnAt: Date.now() + 5000,
    expiresAt: Date.now() + 35000,
  },
  party: { party, canJoinAt: null },
};

export const mockFetchResponse = () => {
  fetchMock.resetMocks();
  fetchMock.mockIf(/^https?:\/\/.+$/, async (req) => {
    switch (true) {
      case req.method === 'GET' && req.url.endsWith('/status'):
        return JSON.stringify(response.status);
      case req.method === 'GET' && req.url.endsWith('/configuration'):
        return JSON.stringify(response.configuration);
      case req.method === 'POST' && req.url.endsWith('/user/new'):
        return JSON.stringify(response.user);
      case req.method === 'GET' && req.url.endsWith('/api/user'):
        return JSON.stringify(response.user);
      case req.method === 'POST' && req.url.endsWith('/user/recovery-code'):
        return JSON.stringify(response.recoveryCode);
      case req.method === 'POST' && req.url.endsWith('/auth/recover'):
        return JSON.stringify({ token: testToken, ...response.user });
      case req.method === 'GET' && req.url.endsWith(`/user/${user.id}`):
        return JSON.stringify(response.user);
      case req.method === 'PUT' && req.url.endsWith('/user'):
        return JSON.stringify({ ...user, token: testToken });
      case req.method === 'DELETE' && req.url.endsWith('/user'):
        return JSON.stringify(user);
      case req.method === 'POST' && req.url.endsWith('/user/count/increment'):
        response.count.count++;
        return JSON.stringify(response.count);
      case req.method === 'POST' && req.url.endsWith('/party/join'):
        if (JSON.parse(await req.text()).code !== party.inviteCode) {
          return {
            status: 404,
            body: JSON.stringify({ message: 'No party with that code' }),
          };
        }
        return JSON.stringify(response.party);
      case req.method === 'POST' && req.url.endsWith('/party/leave'):
        return JSON.stringify({ party: null, canJoinAt: null });
      case /\/party(\/|$)/.test(new URL(req.url).pathname):
        return JSON.stringify(response.party);
      default:
        return JSON.stringify({});
    }
  });
};
