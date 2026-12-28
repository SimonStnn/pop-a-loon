import {
  RemoteResponse,
  devRemoteResponse,
  Prettify,
  Endpoint,
  BalloonName,
} from '@/const';
import log from '@/managers/log';
import storage from '@/managers/storage';

interface RequestParams {
  [key: string]: string | number | undefined;
}

/**
 * Stay below the 30 seconds after which browsers stop an idle background, so a
 * server that never answers becomes a normal error.
 */
const REQUEST_TIMEOUT_MS = 20 * 1000;

/**
 * Sent in the body of POST and PUT requests, never in the URL: credentials and
 * spawn tokens, invite codes, and text the player typed.
 */
const BODY_PARAMS = new Set(['code', 'spawnToken', 'name']);

export class AuthenticationError extends Error {
  constructor() {
    super('Authentication failed');
    this.name = 'AuthenticationError';
  }
}

/** The backend answered, but not with success. */
export class RemoteRequestError extends Error {
  constructor(
    url: string,
    public readonly status: number,
    /** The `message` the backend sent along, if any. */
    public readonly serverMessage?: string
  ) {
    super(`Failed to fetch ${url}`);
    this.name = 'RemoteRequestError';
  }
}

class BackendAPI {
  private static instance: BackendAPI;
  private static readonly BASE_URL =
    process.env.API_BASE_URL ||
    (process.env.NODE_ENV === 'production'
      ? 'https://pop-a-loon.stijnen.be'
      : 'http://localhost:3000');

  private available: boolean | null = null;
  private lastChecked: Date | null = null;

  private constructor() {}

  public static getInstance() {
    if (!BackendAPI.instance) {
      BackendAPI.instance = new BackendAPI();
    }
    return BackendAPI.instance;
  }

  public get baseUrl() {
    return BackendAPI.BASE_URL;
  }

  public get availability() {
    return this.available;
  }

  public get lastCheckedAt() {
    return this.lastChecked?.getTime() ?? null;
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: Endpoint,
    params?: RequestParams
  ): Promise<T> {
    if (process.env.REMOTE === 'noremote') {
      if ((endpoint as string).startsWith('/party/member/')) {
        endpoint = '/party/member/:id';
      }
      if (
        (endpoint as string).startsWith(`/user/`) &&
        endpoint.split('/')[2].match(/^[0-9a-fA-F]{24}$/)
      ) {
        endpoint = '/user/:id';
      }
      return devRemoteResponse[endpoint] as any;
    }
    const url = new URL(`${BackendAPI.BASE_URL}/api${endpoint}`);
    const searchParams = new URLSearchParams();
    const body: Record<string, string> = {};

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined) continue;
        if ((method === 'POST' || method === 'PUT') && BODY_PARAMS.has(key)) {
          body[key] = String(value);
        } else {
          searchParams.append(key, String(value));
        }
      }
    }

    const fetchOptions: RequestInit = {
      method,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        authorization: (await storage.sync.get('token')) || '',
      },
    };

    if (searchParams.toString()) {
      url.search = searchParams.toString();
    }

    if (Object.keys(body).length > 0) {
      fetchOptions.headers = {
        ...fetchOptions.headers,
        'Content-Type': 'application/json',
      };
      fetchOptions.body = JSON.stringify(body);
    }

    const response = await fetch(url.toString(), fetchOptions);
    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      log.error(response, errorBody);
      if (response.status === 401 || response.status === 403) {
        throw new AuthenticationError();
      }
      throw new RemoteRequestError(
        url.toString(),
        response.status,
        typeof errorBody?.message === 'string' ? errorBody.message : undefined
      );
    }
    return response.json() as Promise<T>;
  }

  public async isAvailable() {
    const now = new Date();
    // If the result is less than one minute old, return the stored result
    if (
      this.lastChecked &&
      this.available !== null &&
      now.getTime() - this.lastChecked.getTime() < 60000
    ) {
      return this.available;
    }

    this.lastChecked = now;
    try {
      this.available = (await this.getStatus()).status === 'up';
      return this.available;
    } catch (e) {
      this.available = false;
      log.warn('Remote is not available');
      log.debug(BackendAPI.BASE_URL, e);
      return false;
    }
  }

  public async getStatus() {
    return await this.request<RemoteResponse['status']>('GET', '/status');
  }

  public async getConfiguration() {
    return await this.request<RemoteResponse['configuration']>(
      'GET',
      '/configuration'
    );
  }

  public async getSpawnToken(spawnRate?: number) {
    return await this.request<RemoteResponse['spawnToken']>(
      'GET',
      '/configuration/spawn-token',
      { 'spawn-rate': spawnRate }
    );
  }

  public async NewUser(username?: string, email?: string) {
    return await this.request<
      Prettify<{ token: string } & RemoteResponse['user']>
    >('POST', '/user/new', {
      username,
      email,
    });
  }

  public async getSelf() {
    return await this.request<RemoteResponse['user']>('GET', '/user');
  }

  public async getUser(id: string) {
    return await this.request<RemoteResponse['user']>(
      'GET',
      `/user/${id as ':id'}`
    );
  }

  public async createRecoveryCode() {
    return await this.request<RemoteResponse['recoveryCode']>(
      'POST',
      '/user/recovery-code'
    );
  }

  public async recoverAccount(code: string) {
    return await this.request<
      Prettify<{ token: string } & RemoteResponse['user']>
    >('POST', '/auth/recover', { code });
  }

  public async putUser(props: { [K in 'username' | 'email']?: string }) {
    return await this.request<RemoteResponse['user']>('PUT', `/user`, props);
  }

  /**
   * Delete the account on the server. Unless `keepLocalData` is set, also
   * clear everything stored for it in the browser.
   */
  public async deleteUser(
    token: string,
    { keepLocalData = false }: { keepLocalData?: boolean } = {}
  ) {
    if ((await storage.sync.get('token')) !== token)
      throw new Error('Cannot delete user without token');
    const response = await this.request<RemoteResponse['user']>(
      'DELETE',
      `/user`
    );
    if (keepLocalData) return response;
    await storage.sync.clear();
    await storage.local.remove('pendingRecoveryCode');
    await storage.local.remove('spawnSchedule');
    return response;
  }

  public async incrementCount(type: BalloonName, spawnToken?: string) {
    return await this.request<RemoteResponse['count']>(
      'POST',
      '/user/count/increment',
      {
        type,
        spawnToken,
      }
    );
  }

  public async getLeaderboard(
    limit?: number,
    skip?: number,
    startDate?: Date | null,
    endDate?: Date | null
  ) {
    return await this.request<RemoteResponse['leaderboard']>(
      'GET',
      '/leaderboard',
      {
        limit,
        skip,
        'start-date': startDate?.toISOString(),
        'end-date': endDate?.toISOString(),
      }
    );
  }

  public async getStatistics() {
    return await this.request<RemoteResponse['statistics']>(
      'GET',
      '/statistics'
    );
  }

  public async getPopHistory(start: Date, end: Date, global = false) {
    const res = await this.request<RemoteResponse['popHistory']>(
      'GET',
      '/statistics/history',
      {
        'start-date': start.toISOString(),
        'end-date': end.toISOString(),
        id: global ? undefined : (await storage.sync.get('user')).id,
      }
    );
    res.history.forEach((node) => {
      node.date = new Date(node.date);
      return node;
    });
    return res;
  }

  public async getScores() {
    return await this.request<RemoteResponse['scores']>(
      'GET',
      '/statistics/scores'
    );
  }

  public async getParty() {
    return await this.request<RemoteResponse['party']>('GET', '/party');
  }

  public async createParty(name: string) {
    return await this.request<RemoteResponse['party']>('POST', '/party', {
      name,
    });
  }

  /** Host only. */
  public async renameParty(name: string) {
    return await this.request<RemoteResponse['party']>('PUT', '/party', {
      name,
    });
  }

  public async joinParty(inviteCode: string) {
    return await this.request<RemoteResponse['party']>('POST', '/party/join', {
      code: inviteCode,
    });
  }

  /**
   * Removes a member: the host removing someone, or any member removing
   * themselves to leave. Leaving answers `{ party: null }`.
   */
  public async removePartyMember(userId: string) {
    return await this.request<RemoteResponse['party']>(
      'DELETE',
      `/party/member/${userId as ':id'}`
    );
  }

  /** Host only. The old invite code stops working. */
  public async rotatePartyCode() {
    return await this.request<RemoteResponse['party']>(
      'POST',
      '/party/invite-code'
    );
  }

  /** This season's party league: the top 10 and the player's own party. */
  public async getPartyLeaderboard() {
    return await this.request<RemoteResponse['partyLeaderboard']>(
      'GET',
      '/party/leaderboard'
    );
  }
}

export default BackendAPI.getInstance();
