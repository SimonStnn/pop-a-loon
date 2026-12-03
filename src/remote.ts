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

export class AuthenticationError extends Error {
  constructor() {
    super('Authentication failed');
    this.name = 'AuthenticationError';
  }
}

class BackendAPI {
  private static instance: BackendAPI;
  private static readonly BASE_URL =
    process.env.NODE_ENV === 'production'
      ? 'https://pop-a-loon.stijnen.be'
      : 'http://localhost:3000';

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
        // Credentials and spawn tokens belong in the body, never in the URL.
        if (method === 'POST' && (key === 'code' || key === 'spawnToken')) {
          body[key] = String(value);
        } else {
          searchParams.append(key, String(value));
        }
      }
    }

    const fetchOptions: RequestInit = {
      method,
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
      log.error(response, await response.json());
      if (response.status === 401 || response.status === 403) {
        throw new AuthenticationError();
      }
      throw new Error(`Failed to fetch ${url.toString()}`);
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

  public async deleteUser(token: string) {
    if ((await storage.sync.get('token')) !== token)
      throw new Error('Cannot delete user without token');
    const response = await this.request<RemoteResponse['user']>(
      'DELETE',
      `/user`
    );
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

  /**
   * Balloon display metadata. Older backends don't have this endpoint, so
   * callers can safely fall back to the metadata defined on balloon classes.
   */
  public async getBalloons() {
    try {
      return await this.request<RemoteResponse['balloons']>(
        'GET',
        '/configuration/balloons'
      );
    } catch (e) {
      log.debug('Balloon metadata unavailable, using local fallback');
      return { balloons: [] as RemoteResponse['balloons']['balloons'] };
    }
  }
}

export default BackendAPI.getInstance();
