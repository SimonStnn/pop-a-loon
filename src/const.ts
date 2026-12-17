import * as Balloons from '@/balloons';
import { LogLevelNumbers } from '@/managers/log';
import type { MessageId } from '@/popup/messages';

//
// * Config types
//

type _initialConfig = {
  popVolume: number;
  spawnRate: number;
  fullScreenVideoSpawn: boolean;
} & RemoteConfig;

export const DEV_NOREMOTE =
  process.env.REMOTE === 'noremote' && process.env.NODE_ENV !== 'production';

export const initalConfig: _initialConfig = {
  // Local config
  popVolume: 70,
  spawnRate: 1,
  fullScreenVideoSpawn: false,

  // Remote config -> can be overriden by the remote
  badge: {
    color: '#26282b',
    backgroundColor: '#7aa5eb',
  },
  spawnInterval: {
    min: 1000,
    max: 10 * 60000,
  },
};

//
// * Remote types
//

export type User = {
  id: string;
  username?: string;
  email?: string;
  hasRecoveryCode?: boolean;
  count: number;
  updatedAt: string;
  createdAt: string;
};

export type HistoryBucket = 'day' | 'week' | 'month';

export type HistoryNode = {
  date: Date;
  pops: Record<BalloonName, number>;
};

export type PartyRole = 'host' | 'member';

export type PartyMember = {
  id: string;
  username: string;
  role: PartyRole;
  joinedAt: string;
  /** Pops this member made for the party in the current season. */
  seasonCount: number;
};

export type Party = {
  id: string;
  name: string;
  emoji: string;
  inviteCode: string;
  maxMembers: number;
  /** The current weekly season, as an ISO week such as `2026-W51`. */
  season: string;
  seasonEndsAt: string;
  /** Pops all members made for the party in the current season. */
  seasonCount: number;
  members: PartyMember[];
  createdAt: string;
};

export type RemoteConfig = {
  badge: {
    color: hexColor;
    backgroundColor: hexColor;
  };
  spawnInterval: {
    min: number;
    max: number;
  };
};

export type RemoteResponse = {
  user: User;
  recoveryCode: {
    code: string;
  };
  count: {
    id: string;
    count: number;
    updatedAt: string;
  };
  status: {
    status: 'up';
    version: string;
  };
  configuration: RemoteConfig;
  spawnToken: {
    serverTime: number;
    spawnToken: string;
    balloonType: BalloonName;
    spawnAt: number;
    expiresAt: number;
  };
  leaderboard: {
    user: User;
    rank: number | null;
    topUsers: User[];
  };
  statistics: {
    totalPopped: number;
  };
  popHistory: {
    history: HistoryNode[];
    bucket?: HistoryBucket;
  };
  scores: {
    scores: {
      name: BalloonName;
      count: number;
    }[];
  };
  party: {
    /** `null` when the player is not in a party. */
    party: Party | null;
    /** When the player may join a party again after leaving one. */
    canJoinAt?: string | null;
  };
};

export type Endpoint =
  | '/status'
  | '/configuration'
  | '/configuration/spawn-token'
  | '/user/new'
  | '/user/recovery-code'
  | '/auth/recover'
  | '/user/:id'
  | '/user'
  | '/user/count/increment'
  | '/leaderboard'
  | '/statistics'
  | '/statistics/history'
  | '/statistics/scores'
  | '/party'
  | '/party/join'
  | '/party/leave'
  | '/party/member/:id'
  | '/party/invite-code';

//
// * Storage types
//

type Config = Prettify<typeof initalConfig & RemoteConfig>;

export type SyncStorageStructure = {
  config: Config;
  token: string;
  user: User;
  snooze: number | null;
  accountInitialized?: boolean;
  needsRecovery?: boolean;
  recoveryCodeSaved?: boolean;
  /** When the user dismissed each message, in milliseconds since the epoch. */
  dismissedMessages?: Partial<Record<MessageId, number>>;
};
export type SyncStorageKey = keyof SyncStorageStructure;

// The backend's server-owned spawn schedule, cached locally so the background
// worker can survive suspension between scheduling and spawning.
export type SpawnSchedule = {
  spawnToken: string;
  balloonType: BalloonName;
  spawnAt: number;
  expiresAt: number;
  spawned?: boolean;
};

export type LocalStorageStructure = {
  loglevel?: LogLevelNumbers;
  pendingRecoveryCode?: string;
  /** The last background setup threw; a restart is scheduled. */
  setupFailed?: boolean;
  spawnSchedule?: SpawnSchedule;
  /** The last party the popup saw, so the Party page can show it at once. */
  party?: Party | null;
};
export type LocalStorageKey = keyof LocalStorageStructure;

//
// * Chrome message types
//

type UpdateCounterMessage = {
  action: 'updateCounter';
  balloonCount: number;
};

type IncrementCount = {
  action: 'incrementCount';
  type: BalloonName;
  spawnToken?: string;
};

type SpawnBalloonMessage = {
  action: 'spawnBalloon';
};

type SetLogLevelMessage = {
  action: 'setLogLevel';
  level: LogLevelNumbers;
};

type GetDebugInfoMessage = {
  action: 'getDebugInfo';
};

type GetSpawnTokenMessage = {
  action: 'getSpawnToken';
};

export type SpawnFailureReason =
  | 'disabled'
  | 'in_flight'
  | 'fetch_failed'
  | 'skipped'
  | 'page_not_allowed';

export type SpawnBalloonNowResponse =
  | { ok: true }
  | { ok: false; reason: SpawnFailureReason };

type SpawnBalloonNowMessage = {
  action: 'spawnBalloonNow';
  balloonType?: BalloonName;
};

export type SpawnTokenMessageResponse = Pick<
  SpawnSchedule,
  'spawnToken' | 'balloonType'
>;

/** State that only lives in the background worker. */
export type DebugInfoResponse = {
  startedAt: number;
  lastSpawn: number | null;
  spawnTimeout: number | null;
  remoteAvailable: boolean | null;
  remoteLastChecked: number | null;
  logLevel: LogLevelNumbers;
  version: string;
  mode: string;
  browser: string;
};

export type Message =
  | UpdateCounterMessage
  | IncrementCount
  | SpawnBalloonMessage
  | SpawnBalloonNowMessage
  | SetLogLevelMessage
  | GetDebugInfoMessage
  | GetSpawnTokenMessage;

//
// * Alarms
//

export type AlarmName =
  | 'spawnBalloon'
  | 'refreshSpawnToken'
  | 'retrySpawnToken'
  | 'restart';

//
// * Development
//

const dev_user: User = {
  id: '6623b79f2fc0a498832e993d',
  username: 'John',
  email: '',
  count: 0,
  updatedAt: '2021-10-10T10:00:00Z',
  createdAt: '2021-10-10T10:00:00Z',
};

export const devRemoteResponse: Record<Endpoint, any> = new Proxy(
  {
    '/status': { status: 'up', version: '1.0.0' },
    '/configuration': {
      ...initalConfig,
      spawnInterval: {
        min: 500,
        max: 0.01 * 60000,
      },
    },
    '/user/count/increment': {},
    '/configuration/spawn-token': {
      serverTime: Date.now(),
      spawnToken: 'dev-token-' + Math.random().toString(36).slice(2),
      balloonType: 'default' as BalloonName,
      spawnAt: Date.now() + 5000,
      expiresAt: Date.now() + 35000,
    },
    '/user/new': { token: 'token', ...dev_user },
    '/user/recovery-code': { code: 'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ' },
    '/auth/recover': { token: 'token', ...dev_user },
    '/user/:id': dev_user,
    '/user': dev_user,
    '/leaderboard': {
      user: dev_user,
      rank: 1,
      topUsers: Array.from({ length: 10 }, (_, i) => ({
        ...dev_user,
        username: `User_${i}`,
        count: (10 - i) * 10,
      })),
    },
    '/statistics': { totalPopped: 100 },
    '/statistics/history': {
      history: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(2021, 10, i + 1),
        pops: {
          default: Math.floor(Math.random() * 100),
          confetti: Math.floor(Math.random() * 100),
          gold: Math.floor(Math.random() * 100),
        },
      })),
    },
    '/statistics/scores': {
      scores: [
        { name: 'default', count: 10 },
        { name: 'confetti', count: 20 },
        { name: 'gold', count: 30 },
      ],
    },
    // The party endpoints depend on the method, so remote.ts answers them
    // with devPartyResponse() instead.
    '/party': { party: null },
    '/party/join': { party: null },
    '/party/leave': { party: null },
    '/party/member/:id': { party: null },
    '/party/invite-code': { party: null },
  },
  {
    get: function (target, prop, receiver) {
      if (prop === '/user/count/increment') {
        return {
          id: dev_user.id,
          count: ++dev_user.count,
          updatedAt: new Date().toISOString(),
        };
      }
      return Reflect.get(target, prop, receiver);
    },
  }
);

/** The party of the dev user. It lives as long as the popup stays open. */
let devParty: Party | null = null;

const devInviteCode = () =>
  'LOON-' + Math.random().toString(36).slice(2, 6).toUpperCase();

/** Answers the party endpoints when the extension runs without a remote. */
export function devPartyResponse(
  method: string,
  endpoint: string,
  params: Record<string, string | number | undefined> = {}
): RemoteResponse['party'] {
  const now = new Date();
  const self = (role: PartyRole): PartyMember => ({
    id: dev_user.id,
    username: dev_user.username || 'John',
    role,
    joinedAt: now.toISOString(),
    seasonCount: 0,
  });
  const newParty = (
    name: string,
    emoji: string,
    members: PartyMember[]
  ): Party => {
    const seasonEnd = new Date(now);
    seasonEnd.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7));
    seasonEnd.setHours(0, 0, 0, 0);
    return {
      id: '6623b79f2fc0a498832e9aaa',
      name,
      emoji,
      inviteCode: devInviteCode(),
      maxMembers: 6,
      season: '2026-W51',
      seasonEndsAt: seasonEnd.toISOString(),
      seasonCount: 0,
      members,
      createdAt: now.toISOString(),
    };
  };

  if (method === 'POST' && endpoint === '/party') {
    devParty = newParty(
      String(params.name ?? 'My party'),
      String(params.emoji ?? '🎈'),
      [self('host')]
    );
  } else if (method === 'PUT' && endpoint === '/party' && devParty) {
    devParty.name = String(params.name ?? devParty.name);
    devParty.emoji = String(params.emoji ?? devParty.emoji);
  } else if (method === 'POST' && endpoint === '/party/join') {
    const member = (username: string, seasonCount: number): PartyMember => ({
      id: Math.random().toString(16).slice(2).padEnd(24, '0'),
      username,
      role: 'member',
      joinedAt: now.toISOString(),
      seasonCount,
    });
    devParty = newParty('Golden Guests', '🥇', [
      { ...member('Sam', 168), role: 'host' },
      member('Lien', 84),
      member('Ruben', 39),
      self('member'),
    ]);
  } else if (method === 'POST' && endpoint === '/party/leave') {
    devParty = null;
  } else if (method === 'DELETE' && devParty) {
    const id = endpoint.split('/').pop();
    devParty.members = devParty.members.filter((m) => m.id !== id);
  } else if (method === 'POST' && endpoint === '/party/invite-code') {
    if (devParty) devParty.inviteCode = devInviteCode();
  }

  if (devParty) {
    devParty.seasonCount = devParty.members.reduce(
      (sum, m) => sum + m.seasonCount,
      0
    );
  }
  return { party: devParty && structuredClone(devParty), canJoinAt: null };
}

//
// * Other
//

export const BalloonContainerId = 'balloon-container';

export type BalloonInstance = InstanceType<
  (typeof Balloons)[keyof typeof Balloons]
>;
export type BalloonName = BalloonInstance['name'];

export type hexColor = string;

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};
