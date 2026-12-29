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
  /** Show the pop count on the toolbar icon. */
  showBadge: boolean;
} & RemoteConfig;

export const DEV_NOREMOTE =
  process.env.REMOTE === 'noremote' && process.env.NODE_ENV !== 'production';

export const initalConfig: _initialConfig = {
  // Local config
  popVolume: 70,
  spawnRate: 1,
  fullScreenVideoSpawn: false,
  showBadge: true,

  // Remote config -> can be overriden by the remote
  badge: {
    // Navy, so the badge stands out on the blue tile of the icon.
    color: '#ffffff',
    backgroundColor: '#1e285a',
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

export type PartyMember = {
  id: string;
  username: string;
  /** Pops this member made for the party in the current season. */
  seasonCount: number;
};

export type Party = {
  name: string;
  inviteCode: string;
  hostId: string;
  /** A backend setting that holds for every party; not stored per party. */
  maxMembers: number;
  seasonEndsAt: string;
  /** Pops made for the party this season, also by members who left since. */
  seasonCount: number;
  /** This season's goal, computed by the backend from the member count. */
  seasonGoal: number;
  /** In the order they joined. */
  members: PartyMember[];
  /** This season's news, newest first, at most 10. Derived, not stored. */
  feed: PartyFeedItem[];
};

export type PartyFeedItem = { at: string } & (
  | { type: 'joined'; username: string }
  | { type: 'rarePop'; username: string; balloon: BalloonName }
  | { type: 'goalReached' }
);

/** A party on the weekly league. Only the name is public, never members. */
export type PartyRanking = {
  rank: number;
  name: string;
  memberCount: number;
  seasonCount: number;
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
  };
  partyLeaderboard: {
    topParties: PartyRanking[];
    /** The player's own party, `null` when they are not in one. */
    ownParty: PartyRanking | null;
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
  | '/party/member/:id'
  | '/party/invite-code'
  | '/party/leaderboard';

export const privacyPolicyUrl =
  'https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md';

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
  /** When the player agreed to the data use, in milliseconds since the epoch. */
  consentedAt?: number;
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

/** Set while the welcome page runs after a new install. */
export type Onboarding = {
  /** The welcome page's tab. */
  tabId?: number;
  /** The user clicked "I'm ready": the next balloon goes to the welcome tab. */
  ready: boolean;
  /** When the welcome page opened, in milliseconds since the epoch. */
  startedAt: number;
};

export type LocalStorageStructure = {
  loglevel?: LogLevelNumbers;
  pendingRecoveryCode?: string;
  /** The last background setup threw; a restart is scheduled. */
  setupFailed?: boolean;
  spawnSchedule?: SpawnSchedule;
  /** Holds scheduled spawns while the welcome page runs. */
  onboarding?: Onboarding;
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

type SetLogLevelMessage = {
  action: 'setLogLevel';
  level: LogLevelNumbers;
};

/** A setting changed: show or hide the badge again from the stored config. */
type RefreshBadgeMessage = {
  action: 'refreshBadge';
};

type GetDebugInfoMessage = {
  action: 'getDebugInfo';
};

type GetSpawnTokenMessage = {
  action: 'getSpawnToken';
};

/** The player agreed to the data use: create the account and start. */
type ConsentGivenMessage = {
  action: 'consentGiven';
};

/** The welcome page asks for its balloon, or for another try. */
type OnboardingReadyMessage = {
  action: 'onboardingReady';
};

/** The background tells the welcome page to load its balloon. */
type OnboardingSpawnMessage = {
  action: 'onboardingSpawn';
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
  | SpawnBalloonNowMessage
  | SetLogLevelMessage
  | RefreshBadgeMessage
  | GetDebugInfoMessage
  | GetSpawnTokenMessage
  | ConsentGivenMessage
  | OnboardingReadyMessage
  | OnboardingSpawnMessage;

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

const devParty: Party = {
  name: 'Golden Guests',
  inviteCode: 'LOON-7K3Q',
  // The dev user is host, so the host actions show too.
  hostId: dev_user.id,
  maxMembers: 6,
  seasonEndsAt: new Date(Date.now() + 3 * 24 * 3_600_000).toISOString(),
  seasonCount: 412,
  seasonGoal: 600,
  members: [
    { id: dev_user.id, username: 'John', seasonCount: 121 },
    { id: 'a1b2c3d4e5f60718293a4b5c', username: 'Sam', seasonCount: 168 },
    { id: 'b1b2c3d4e5f60718293a4b5c', username: 'Lien', seasonCount: 84 },
    { id: 'c1b2c3d4e5f60718293a4b5c', username: 'Ruben', seasonCount: 39 },
  ],
  feed: [
    {
      type: 'rarePop',
      username: 'Sam',
      balloon: 'gold',
      at: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    },
    {
      type: 'joined',
      username: 'Ruben',
      at: new Date(Date.now() - 26 * 3_600_000).toISOString(),
    },
    {
      type: 'rarePop',
      username: 'Lien',
      balloon: 'disco',
      at: new Date(Date.now() - 50 * 3_600_000).toISOString(),
    },
  ],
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
    '/party': { party: devParty },
    '/party/join': { party: devParty },
    // Shows leaving: removing yourself from the party.
    '/party/member/:id': { party: null },
    '/party/invite-code': { party: devParty },
    '/party/leaderboard': {
      topParties: [
        { rank: 1, name: 'Pop Squad', memberCount: 6, seasonCount: 1204 },
        { rank: 2, name: 'Sky Snackers', memberCount: 5, seasonCount: 1090 },
        { rank: 3, name: 'The Poppers', memberCount: 3, seasonCount: 980 },
        ...Array.from({ length: 7 }, (_, i) => ({
          rank: i + 4,
          name: `Party ${i + 4}`,
          memberCount: 4,
          seasonCount: 900 - i * 60,
        })),
      ],
      ownParty: {
        rank: 12,
        name: 'Golden Guests',
        memberCount: 4,
        seasonCount: 412,
      },
    },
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

//
// * Other
//

export const BalloonContainerId = 'pop-a-loon-container';

/**
 * Where the content script leaves its spawn result: 'spawned', or why not.
 * `executeScript` cannot return it directly because webpack wraps the bundle
 * in a function, which makes the script's own last value `undefined`.
 */
export const SpawnResultKey = 'popALoonSpawnResult';

export type BalloonInstance = InstanceType<
  (typeof Balloons)[keyof typeof Balloons]
>;
/** Each balloon's `name` is its exported class name in lower case. */
export type BalloonName = Lowercase<keyof typeof Balloons>;

export type hexColor = string;

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};
