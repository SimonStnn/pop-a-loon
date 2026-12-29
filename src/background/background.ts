import { abbreviateNumber } from 'js-abbreviation-number';
import browser from 'webextension-polyfill';
import { evaluateSpawnGate } from './spawn-policy';
import { isValidBalloonName } from '@/balloon-names';
import { needsConsent } from '@/consent';
import {
  AlarmName,
  DEV_NOREMOTE,
  Message,
  Onboarding,
  SpawnBalloonNowResponse,
  SpawnResultKey,
  SpawnSchedule,
  SpawnTokenMessageResponse,
  User,
  initalConfig,
} from '@/const';
import log, { type LogLevelNames } from '@/managers/log';
import storage from '@/managers/storage';
import remote, { AuthenticationError } from '@/remote';
import {
  getBrowser,
  isRunningInBackground,
  isInSnooze,
  sendMessage,
  shuffle,
  sleep,
} from '@/utils';

console.log(
  "%cIf someone told you to copy/paste something here you have an 11/10 chance you're being scammed.",
  'font-size:18px; color: red; font-weight: bold; padding: 25px 10px;'
);

/**
 * Show the pop count on the toolbar icon, or nothing when the badge is turned
 * off in the settings. Without a count it uses the stored user's.
 */
const updateBadge = async (count?: number) => {
  const config = await storage.sync.get('config');
  if (config?.showBadge === false) {
    await browser.action.setBadgeText({ text: '' });
    return;
  }
  const shown = count ?? (await storage.sync.get('user'))?.count ?? 0;
  await browser.action.setBadgeText({ text: abbreviateNumber(shown) });
  if (config?.badge) {
    await browser.action.setBadgeBackgroundColor({
      color: config.badge.backgroundColor,
    });
    await browser.action.setBadgeTextColor({ color: config.badge.color });
  }
};

(() => {
  // Check if the background script is running in the background
  if (!isRunningInBackground()) return;

  // Stored loglevel is the single source of truth across extension contexts.
  (async () => {
    const storedLevel = await storage.local.get('loglevel');
    if (storedLevel !== undefined) log.setLevel(storedLevel);
    else if (process.env.NODE_ENV === 'development') log.setLevel('debug');
    else log.setLevel('info');
  })();

  const startedAt = Date.now();
  const rapidSpawnPenalty = 5 * 60 * 1000; // 5 minutes
  const spawnTokenFetchAttempts = 3;
  const spawnTokenRetryBaseMs = 1000;
  const spawnTokenRetryAlarmMs = 30 * 1000;
  const setupFallbackMs = 2 * 60 * 1000;
  // After this, a welcome page left open no longer holds balloons back.
  const onboardingMaxMs = 60 * 60 * 1000;
  let lastSpawn: number;
  let spawnTimeout: number | null = null;
  // One-time token handed to the content script injected into a tab. Scoped by
  // tab id and cleared on first request; never written to the page's window.
  let pendingSpawnToken:
    | (SpawnTokenMessageResponse & { tabId: number })
    | null = null;
  let manualSpawnInFlight: Promise<SpawnBalloonNowResponse> | null = null;

  /** Returns false while it waits for the player's consent. */
  const setup = async (): Promise<boolean> => {
    log.info('Pop-a-loon version:', process.env.npm_package_version);
    log.debug(`Mode: ${process.env.NODE_ENV}`);
    log.debug('Browser:', getBrowser());
    log.debug('Running in background:', isRunningInBackground());
    log.debug(
      'Logging level:',
      log.toLogLevelName(log.getLevel()),
      '(',
      log.getLevel(),
      ')'
    );
    log.debug('');

    // Clear all alarms
    await browser.alarms.clearAll();

    // Contact the server only after the player agreed. The welcome page or the
    // popup asks for it and then sends `consentGiven`.
    if (await needsConsent()) {
      log.info('Waiting for consent');
      await browser.action.setBadgeText({ text: '' });
      return false;
    }

    // The browser may stop the background before setup finishes or fails. Keep
    // a fallback armed until then, or nothing would ever start it again.
    await browser.alarms.create('restart', {
      when: Date.now() + setupFallbackMs,
    });

    const remoteAvailable = await remote.isAvailable();
    if (!remoteAvailable) {
      log.warn('Remote is not available, retrying in 1 minute');
      await browser.alarms.create('restart', { when: Date.now() + 60000 });
      return true;
    }

    // A token from an older version also means this account is already set up.
    // Never create a new account once one exists locally: a lost token must
    // lead to recovery, not to a second anonymous account.
    const initialized =
      (await storage.sync.get('accountInitialized')) ||
      Boolean(await storage.sync.get('token'));

    if (!initialized) {
      const usr = await remote.NewUser();
      await storage.sync.set('token', usr.token);
    }
    await storage.sync.set('accountInitialized', true);

    let user: User;
    try {
      // Also validates the token before any balloons are scheduled.
      user = await remote.getSelf();
    } catch (e) {
      if (e instanceof AuthenticationError) {
        log.warn('Account needs recovery');
        await storage.sync.set('needsRecovery', true);
        await browser.alarms.clear('restart');
        return true;
      }
      throw e;
    }
    await storage.sync.set('user', user);
    await storage.sync.set('needsRecovery', false);

    // Get the config from the remote
    const remoteConfig = await remote.getConfiguration();
    // Get the config from the local storage
    const config = (await storage.sync.get('config')) || initalConfig;
    // Merge the local config with the remote config
    await storage.sync.set('config', {
      ...initalConfig,
      ...config, // config overrides the initial config
      ...remoteConfig, // remoteConfig overrides the config
    });

    // Ask the backend when the next balloon should spawn and arm the alarm
    await scheduleNext();

    // Set badge number and colors
    await updateBadge(user.count || 0);

    await browser.alarms.clear('restart');
    log.debug('Setup complete');
    return true;
  };

  const getSchedule = async () => await storage.local.get('spawnSchedule');

  const fetchScheduleOnce = async (): Promise<SpawnSchedule> => {
    // Forward the user's spawnRate slider. The backend clamps it and applies
    // it when it creates the next schedule.
    const config = await storage.sync.get('config');
    const requestedAt = Date.now();
    const data = await remote.getSpawnToken(config?.spawnRate);
    const receivedAt = Date.now();

    // spawnAt/expiresAt are server-clock timestamps, but browser alarms run
    // on the local clock. Estimate the offset assuming request and response
    // took about the same time: the server clock at receipt was roughly
    // serverTime + half the round trip.
    const clockOffset =
      typeof data.serverTime === 'number'
        ? data.serverTime - (requestedAt + receivedAt) / 2
        : 0;
    if (clockOffset) {
      log.debug(' - Correcting server clock skew', clockOffset, 'ms');
    }

    const schedule: SpawnSchedule = {
      ...data,
      spawnAt: data.spawnAt - clockOffset,
      expiresAt: data.expiresAt - clockOffset,
      spawned: false,
    };
    await storage.local.set('spawnSchedule', schedule);
    return schedule;
  };

  /**
   * There is no tokenless fallback: every pop needs a server-issued token.
   * Retry a transient failure with bounded backoff, then give up on this
   * balloon and let the caller arm a retry alarm.
   */
  const fetchSchedule = async (): Promise<SpawnSchedule | null> => {
    for (let attempt = 1; attempt <= spawnTokenFetchAttempts; attempt++) {
      try {
        return await fetchScheduleOnce();
      } catch (e) {
        log.softerror(
          ` - Failed to fetch spawn token (attempt ${attempt}/${spawnTokenFetchAttempts})`,
          e
        );
        if (attempt < spawnTokenFetchAttempts) {
          await sleep(spawnTokenRetryBaseMs * 2 ** (attempt - 1));
        }
      }
    }
    return null;
  };

  const clearSchedule = async () => {
    await storage.local.remove('spawnSchedule');
  };

  /** Active tabs in normal browser windows that are not minimized. */
  const visibleActiveTabs = async () => {
    const windows = await browser.windows.getAll({
      populate: true,
      windowTypes: ['normal'],
    });
    return windows
      .filter((window) => window.state !== 'minimized')
      .flatMap((window) => window.tabs?.filter((tab) => tab.active) ?? []);
  };

  /**
   * Run the content script in a tab and report what it did. A page that is
   * hidden (minimized or covered window, background tab) gets no balloon:
   * hidden pages do not animate, so balloons would wait there and all rise
   * together once the page is shown again.
   */
  const injectSpawnScript = async (tabId: number): Promise<string> => {
    try {
      const [visibility] = await browser.scripting.executeScript({
        target: { tabId },
        // Also clear an earlier spawn's result, so a script that fails to
        // start can't be mistaken for a spawn.
        func: (key: string) => {
          delete (globalThis as Record<string, unknown>)[key];
          return document.visibilityState;
        },
        args: [SpawnResultKey],
      });
      if (visibility?.result !== 'visible') return 'page hidden';

      await browser.scripting.executeScript({
        files: ['spawn-balloon.js'],
        target: { tabId },
      });
      // The file's own result is always undefined (webpack wraps the bundle),
      // so read the result the script left behind. A promise is awaited.
      const [spawn] = await browser.scripting.executeScript({
        target: { tabId },
        func: (key: string) =>
          Promise.resolve((globalThis as Record<string, unknown>)[key]).catch(
            (e) => `error (${e})`
          ),
        args: [SpawnResultKey],
      });
      return typeof spawn?.result === 'string' ? spawn.result : 'no result';
    } catch (e) {
      return `page not allowed (${e})`;
    }
  };

  const endOnboarding = async () => {
    await storage.local.remove('onboarding');
  };

  /**
   * The running onboarding, if any. A welcome page that was closed while the
   * background was asleep, or that has been open too long, ends it, so a stale
   * flag can never hold balloons back for good.
   */
  const getOnboarding = async (): Promise<Onboarding | undefined> => {
    const onboarding = await storage.local.get('onboarding');
    if (!onboarding) return undefined;

    let stale = Date.now() - onboarding.startedAt > onboardingMaxMs;
    if (!stale && onboarding.tabId !== undefined) {
      try {
        await browser.tabs.get(onboarding.tabId);
      } catch {
        stale = true;
      }
    }
    if (!stale) return onboarding;

    log.debug('Ending stale onboarding');
    await endOnboarding();
    return undefined;
  };

  /** Open the welcome page once, right after a new install. */
  const startOnboarding = async () => {
    await storage.local.set('onboarding', {
      ready: false,
      startedAt: Date.now(),
    });
    try {
      const tab = await browser.tabs.create({
        url: browser.runtime.getURL('welcome.html'),
      });
      const onboarding = await storage.local.get('onboarding');
      if (onboarding) {
        await storage.local.set('onboarding', { ...onboarding, tabId: tab.id });
      }
    } catch (e) {
      log.softerror('Could not open the welcome page', e);
      await endOnboarding();
    }
  };

  /**
   * The welcome page closed before its balloon was popped. Let the balloon
   * spawn while browsing instead.
   */
  const onWelcomeTabClosed = async () => {
    await endOnboarding();
    const schedule = await getSchedule();
    if (schedule?.spawned) {
      await storage.local.set('spawnSchedule', { ...schedule, spawned: false });
    }
    await scheduleNext();
  };

  const spawnBalloon = async (
    schedule: SpawnSchedule,
    force = false
  ): Promise<SpawnBalloonNowResponse> => {
    log.groupCollapsed(
      'debug',
      `(${new Date().toLocaleTimeString()}) Spawning Balloon...`
    );
    log.time('debug', 'Spawn Time');

    const now = Date.now();
    const minSpawnInterval = (await storage.sync.get('config')).spawnInterval
      .min;
    const skipSpawnMessage = (
      note: any,
      level: LogLevelNames = 'softwarn'
    ): SpawnBalloonNowResponse => {
      log[level](`Skipping spawnBalloon message: \r\n\t`, note);
      log.timeEnd('debug', 'Spawn Time');
      log.groupEnd('debug');
      return { ok: false, reason: 'skipped' };
    };

    // While the welcome page runs, hold the balloon until the user is ready,
    // then send it to the welcome tab instead of a random one.
    const onboarding = force ? undefined : await getOnboarding();
    if (onboarding) {
      if (!onboarding.ready || onboarding.tabId === undefined) {
        return skipSpawnMessage('Waiting for the welcome page', 'debug');
      }
      if (now >= schedule.expiresAt) {
        return skipSpawnMessage('spawn token already expired');
      }
      pendingSpawnToken = schedule.spawnToken
        ? {
            spawnToken: schedule.spawnToken,
            balloonType: schedule.balloonType,
            tabId: onboarding.tabId,
          }
        : null;
      schedule.spawned = true;
      await storage.local.set('spawnSchedule', schedule);
      lastSpawn = now;
      // Extension pages do not accept injected scripts, so the welcome page
      // loads the spawn script itself.
      await sendMessage({ action: 'onboardingSpawn' });
      log.info(' - Sent the balloon to the welcome page', onboarding.tabId);
      log.timeEnd('debug', 'Spawn Time');
      log.groupEnd('debug');
      return { ok: true };
    }

    const gate = evaluateSpawnGate({
      force,
      now,
      expiresAt: schedule.expiresAt,
      spawnTimeout,
      lastSpawn,
      minSpawnInterval,
      rapidSpawnPenalty,
      inSnooze: force ? false : await isInSnooze(),
      idleState: force ? 'active' : await browser.idle.queryState(5 * 60),
    });

    if (gate.skip) {
      if (gate.spawnTimeout !== undefined) {
        spawnTimeout = gate.spawnTimeout;
      }
      return skipSpawnMessage(gate.reason);
    }
    log.debug(' - Spawn token still valid');

    if (!force) {
      log.debug(' - No spawn timeout');
      log.debug(' - Last spawn was not too recent');
      log.debug(' - Not in snooze');
      log.debug(' - Browser is not idle');
    } else {
      log.debug(' - Force spawn: skipping rate limit checks');
      log.debug(' - skipping snooze check (forced)');
      log.debug(' - skipping idle check (forced)');
    }

    // A manual spawn belongs in the window the user is looking at. Scheduled
    // spawns pick from the active tabs of all windows that are not minimized.
    let tabs = force
      ? await browser.tabs.query({ active: true, lastFocusedWindow: true })
      : [];
    if (tabs.length === 0) tabs = await visibleActiveTabs();
    if (tabs.length === 0) log.softwarn(' - No visible tab');

    let response: SpawnBalloonNowResponse = {
      ok: false,
      reason: 'page_not_allowed',
    };
    // Try the candidates in random order until one shows the balloon.
    for (const tab of shuffle(tabs)) {
      if (!tab.id) continue;
      log.debug(' - Trying tab', tab.id);
      // Hand the one-time token to the content script over the extension
      // message channel after it starts. It is scoped to this tab and cleared
      // on first request, so host-page scripts can never read it from `window`.
      pendingSpawnToken = schedule.spawnToken
        ? {
            spawnToken: schedule.spawnToken,
            balloonType: schedule.balloonType,
            tabId: tab.id,
          }
        : null;

      const result = await injectSpawnScript(tab.id);
      if (result === 'spawned') {
        log.info(' - Spawned balloon in tab', tab.id);
        // Mark this schedule as spawned so the same balloon is not spawned twice.
        schedule.spawned = true;
        await storage.local.set('spawnSchedule', schedule);
        response = { ok: true };
        break;
      }
      // Browser pages and extension stores do not allow content scripts, a
      // hidden page would only stack balloons up, and a full-screen video
      // can hide them. Keep the token for another candidate tab.
      pendingSpawnToken = null;
      log.softwarn(` - Tab ${tab.id} did not show the balloon:`, result);
    }

    if (response.ok) {
      // For forced/manual spawns use wall time so subsequent natural spawns
      // see the real last-spawn moment; scheduled spawns keep the server
      // spawnAt so a backend-chosen minimum interval cannot trip the
      // recent-spawn guard.
      lastSpawn = force ? now : schedule.spawnAt;
    }
    // When no tab could show the balloon (e.g. the browser is minimized) it is
    // skipped. Its token is only valid for a short time after spawnAt (30
    // seconds on the server) and Chrome alarms cannot fire sooner than 30
    // seconds, so there is no room to retry it. The refreshSpawnToken alarm
    // at expiresAt fetches the next schedule, so balloons never pile up.
    log.timeEnd('debug', 'Spawn Time');
    log.groupEnd('debug');
    return response;
  };

  const doSyncSchedule = async (forceRefresh: boolean) => {
    // No account yet, so no balloons either.
    if (await needsConsent()) return;

    let schedule: SpawnSchedule | null | undefined = forceRefresh
      ? undefined
      : await getSchedule();
    const now = Date.now();

    // No schedule yet, or the previous one expired without being popped.
    // A missed balloon must never be re-spawned with an expired token.
    if (!schedule || now >= schedule.expiresAt) {
      await browser.alarms.clear('spawnBalloon');
      schedule = await fetchSchedule();
      if (!schedule) {
        // Never spawn a balloon without a token. Arm a retry so a suspended
        // service worker cannot leave the extension without a schedule.
        await browser.alarms.create('retrySpawnToken', {
          when: Date.now() + spawnTokenRetryAlarmMs,
        });
        return;
      }
    }
    await browser.alarms.clear('retrySpawnToken');

    if (!schedule.spawned) {
      if (now >= schedule.spawnAt) {
        // The backend-chosen spawn time has arrived.
        await spawnBalloon(schedule);
      } else {
        // Arm the alarm for the backend-chosen spawn time.
        await browser.alarms.create('spawnBalloon', {
          when: schedule.spawnAt,
        });
      }
    }

    // If the balloon is never popped, fetch a fresh schedule on expiry.
    await browser.alarms.create('refreshSpawnToken', {
      when: schedule.expiresAt,
    });
  };

  let scheduling: Promise<void> | null = null;
  let pendingForcedRefresh = false;

  const runSync = async (forceRefresh: boolean) => {
    let force = forceRefresh;
    do {
      pendingForcedRefresh = false;
      try {
        await doSyncSchedule(force);
      } catch (e) {
        log.softerror('Failed to sync spawn schedule', e);
      }
      force = pendingForcedRefresh;
    } while (force);
  };

  const syncSchedule = (forceRefresh = false): Promise<void> => {
    if (scheduling) {
      // Coalesce concurrent alarms/messages instead of dropping them. A forced
      // refresh that arrives mid-sync is replayed once the sync finishes.
      if (forceRefresh) pendingForcedRefresh = true;
      return scheduling;
    }
    const run = runSync(forceRefresh);
    scheduling = run;
    return run.finally(() => {
      scheduling = null;
    });
  };
  const scheduleNext = () => syncSchedule();
  const refreshSchedule = () => syncSchedule(true);

  /** Tell the popup whether setup failed. Never affects setup itself. */
  const reportSetupFailed = async (failed: boolean) => {
    try {
      if (failed) await storage.local.set('setupFailed', true);
      else await storage.local.remove('setupFailed');
    } catch (e) {
      log.warn('Could not update the setup status', e);
    }
  };

  // Set once started, so setup runs only once. Cleared when it stopped to wait
  // for consent, so it can run again after that.
  let backgroundScriptRun: Promise<void> | null = null;
  const backgroundScript = () =>
    (backgroundScriptRun ??= runBackgroundScript());

  const runBackgroundScript = async () => {
    try {
      // If extension is being run in firefox, set the browserAction popup
      if (getBrowser() === 'Firefox' && !('action' in browser)) {
        log.debug('Setting browser action to browser.browserAction');
        (browser as any).action = (browser as any).browserAction;
      }

      if (!(await setup())) backgroundScriptRun = null;
    } catch (e) {
      log.error(e);
      log.info('Restarting in 1 minute');
      // Arm the restart first: it must not depend on the storage write below.
      await browser.alarms.create('restart', { when: Date.now() + 60000 });
      await reportSetupFailed(true);
      return;
    }
    await reportSetupFailed(false);
  };

  browser.alarms.onAlarm.addListener(async (alarm) => {
    log.debug('Alarm triggered', alarm.name);
    switch (alarm.name as AlarmName) {
      case 'spawnBalloon':
        await scheduleNext();
        break;
      case 'refreshSpawnToken':
        // The previous balloon was never popped. Replace its schedule; do not
        // try to spawn it again, its token may already be expired.
        await refreshSchedule();
        break;
      case 'retrySpawnToken':
        await scheduleNext();
        break;
      case 'restart':
        // Restart the extension
        browser.runtime.reload();
        break;
    }
  });

  browser.runtime.onMessage.addListener(async function messageListener(
    message: Message,
    sender,
    sendResponse
  ) {
    log.debug(
      'Message received:',
      message.action,
      message.action === 'spawnBalloonNow' ? message.balloonType : undefined
    );
    switch (message.action) {
      case 'updateCounter':
        await updateBadge(message.balloonCount);
        break;
      case 'refreshBadge':
        await updateBadge();
        break;
      case 'incrementCount':
        try {
          // Increment the count and save it to the local storage
          const newCount = await remote.incrementCount(
            message.type,
            message.spawnToken
          );
          storage.sync.set('user', {
            ...(await storage.sync.get('user')),
            count: newCount.count,
          });
          const msg: Message = {
            action: 'updateCounter',
            balloonCount: newCount.count,
          };
          // Send message to popup if its open
          sendMessage(msg);
          // Call the listener again to update the badge number
          messageListener(msg, sender, sendResponse);

          // The first pop ends the onboarding: later balloons spawn while
          // browsing.
          await endOnboarding();
          // The token was consumed server-side; schedule the next balloon.
          await clearSchedule();
          await scheduleNext();
        } catch (e) {
          // The pop was not accepted (e.g. the token expired). Drop the stale
          // schedule so the next balloon is issued with a valid token.
          log.softerror('Failed to increment count:', e);
          await clearSchedule();
          await refreshSchedule();
        }
        break;
      case 'setLogLevel':
        log.setLevel(message.level);
        break;
      case 'consentGiven':
        // A run that began before the player agreed stops without an account:
        // let it finish first, then run again.
        await backgroundScriptRun;
        await backgroundScript();
        return Boolean(await storage.sync.get('user'));
      case 'onboardingReady': {
        const tabId = sender.tab?.id;
        if (tabId === undefined) return undefined;
        // Opening the welcome page by hand starts an onboarding as well.
        const onboarding = await getOnboarding();
        await storage.local.set('onboarding', {
          startedAt: onboarding?.startedAt ?? Date.now(),
          ready: true,
          tabId,
        });
        // Another try after the balloon floated away: send the same balloon
        // again while its token is still valid.
        const schedule = await getSchedule();
        if (schedule?.spawned) {
          await storage.local.set('spawnSchedule', {
            ...schedule,
            spawned: false,
          });
        }
        await scheduleNext();
        return undefined;
      }
      case 'getSpawnToken': {
        // Only the content script injected into the spawn tab may take the
        // one-time token, and only once. Page scripts have no extension API.
        if (!pendingSpawnToken || sender.tab?.id !== pendingSpawnToken.tabId)
          return undefined;
        const { spawnToken, balloonType } = pendingSpawnToken;
        pendingSpawnToken = null;
        return { spawnToken, balloonType };
      }
      case 'spawnBalloonNow': {
        if (!DEV_NOREMOTE) return { ok: false, reason: 'disabled' };
        if (manualSpawnInFlight) {
          log.debug('Manual spawn ignored: already in flight');
          return { ok: false, reason: 'in_flight' };
        }

        const run = (async (): Promise<SpawnBalloonNowResponse> => {
          if (scheduling) {
            log.debug('Manual spawn waiting for in-flight schedule sync');
            await scheduling;
          }

          log.debug('Manual spawn requested', message.balloonType);
          const schedule = await fetchSchedule();
          if (!schedule) {
            log.warn('Failed to fetch spawn token for manual spawn');
            return { ok: false, reason: 'fetch_failed' };
          }

          log.debug('Fetched schedule for manual spawn', {
            spawnAt: schedule.spawnAt,
            expiresAt: schedule.expiresAt,
            balloonType: schedule.balloonType,
          });

          if (isValidBalloonName(message.balloonType)) {
            schedule.balloonType = message.balloonType;
          } else if (message.balloonType !== undefined) {
            log.softwarn(
              'Invalid manual spawn balloon type, using schedule type',
              message.balloonType
            );
          }

          return await spawnBalloon(schedule, true);
        })();

        manualSpawnInFlight = run;
        try {
          return await run;
        } finally {
          if (manualSpawnInFlight === run) {
            manualSpawnInFlight = null;
          }
        }
      }
      case 'getDebugInfo':
        return {
          startedAt,
          lastSpawn: lastSpawn ?? null,
          spawnTimeout,
          remoteAvailable: remote.availability,
          remoteLastChecked: remote.lastCheckedAt,
          logLevel: log.getLevel(),
          version: process.env.npm_package_version,
          mode: process.env.NODE_ENV,
          browser: getBrowser(),
        };
    }
  });

  browser.tabs.onRemoved.addListener(async (tabId) => {
    const onboarding = await storage.local.get('onboarding');
    if (onboarding?.tabId === tabId) await onWelcomeTabClosed();
  });

  browser.runtime.onStartup.addListener(backgroundScript);
  browser.runtime.onInstalled.addListener(backgroundScript);
  browser.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason === 'install') await startOnboarding();
  });
  setTimeout(backgroundScript, 500);
})();
