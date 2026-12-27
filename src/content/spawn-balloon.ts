import * as balloons from '@/balloons';
import {
  DEV_NOREMOTE,
  SpawnResultKey,
  type SpawnTokenMessageResponse,
} from '@/const';
import log from '@/managers/log';
import storage from '@/managers/storage';
import { getBalloonClass } from '@/resolve-balloon';
import {
  canHoldBalloons,
  getBalloonContainer,
  isFullScreenVideoPlaying,
  sendMessage,
  weightedRandom,
} from '@/utils';
import { isInSeason } from '@/utils';

/**
 * The result tells the background what happened: 'spawned', or why not. The
 * checks run before the token is taken, so a skipped tab leaves it for another.
 */
const spawn = async (): Promise<string> => {
  // Prevent running in popup
  if (document.body.id === 'pop-a-loon') return 'popup';

  const config = await storage.sync.get('config');
  log.setLevel((await storage.local.get('loglevel')) ?? 'info', {
    save: false,
  });

  // Run checks to see if the balloon should spawn
  if (!config.fullScreenVideoSpawn && isFullScreenVideoPlaying()) {
    log.debug('Full screen video playing, not spawning balloon');
    return 'full-screen video';
  }
  if (!canHoldBalloons(document.fullscreenElement)) {
    // A balloon would be drawn behind a full-screen video or frame.
    log.debug('Full-screen element cannot show a balloon');
    return 'full-screen element';
  }

  // Request the one-time token over the extension message channel. It is
  // scoped to this tab and cleared after this call, and is never placed on
  // `window` where a host-page script could read it.
  const spawnTokenData = (await sendMessage({
    action: 'getSpawnToken',
  })) as SpawnTokenMessageResponse | undefined;

  if (!spawnTokenData?.spawnToken && !DEV_NOREMOTE) {
    log.warn('Not spawning a production balloon without a valid token');
    return 'no spawn token';
  }

  log.groupCollapsed('debug', 'Pop-a-loon: Spawning balloon');
  log.time('debug', 'Balloon spawn time');

  // Add the balloon container to the document
  getBalloonContainer();

  let Balloon: ReturnType<typeof getBalloonClass>;

  if (spawnTokenData?.balloonType) {
    // The backend records the pop under the type bound to the spawn token, so
    // render that exact type instead of picking another one locally.
    Balloon = getBalloonClass(spawnTokenData.balloonType);
    if (!Balloon) {
      log.warn(
        ' - Unknown balloonType from backend:',
        spawnTokenData.balloonType
      );
      // A locally chosen balloon would be counted under the backend's type,
      // so skip this spawn rather than show a balloon that pops incorrectly.
      log.timeEnd('debug', 'Balloon spawn time');
      log.groupEnd('debug');
      return 'unknown balloon type';
    }
  } else {
    // Fallback: weighted random selection when no token was issued (dev mode).
    const balloonClasses = Object.values(balloons).filter((BalloonType) => {
      const season = BalloonType.season;
      return (
        !season || process.env.NODE_ENV === 'development' || isInSeason(season)
      );
    });
    const spawnChances = balloonClasses.map(
      (BalloonType) => BalloonType.spawn_chance
    );
    Balloon = weightedRandom(balloonClasses, spawnChances, {
      default: balloons.Default,
    });
  }

  const balloon = new Balloon();
  balloon.spawnToken = spawnTokenData?.spawnToken ?? undefined;
  balloon.rise();

  log.debug('Balloon spawned:', balloon.name);

  log.timeEnd('debug', 'Balloon spawn time');
  log.groupEnd('debug');
  return 'spawned';
};

// The background reads this right after injecting the script (see
// `injectSpawnScript`). Content scripts run in an isolated world, so the page
// cannot see or change it.
(globalThis as Record<string, unknown>)[SpawnResultKey] = spawn();
