export type SpawnGateInput = {
  force: boolean;
  now: number;
  expiresAt: number;
  spawnTimeout: number | null;
  lastSpawn: number | null | undefined;
  minSpawnInterval: number;
  rapidSpawnPenalty: number;
  inSnooze: boolean;
  idleState: string;
};

export type SpawnGateResult =
  | { skip: false }
  | { skip: true; reason: string; spawnTimeout?: number | null };

/**
 * Evaluate whether a spawn should be skipped. This is a pure helper so the
 * force-spawn gate can be unit tested without browser/runtime dependencies.
 *
 * Semantics (must remain stable):
 * - expired token always skips, even when forced
 * - when not forced: timeout, then recent/min interval (+ penalty), then snooze, then idle
 * - when forced: the four client-side checks above are bypassed
 */
export function evaluateSpawnGate(input: SpawnGateInput): SpawnGateResult {
  const {
    force,
    now,
    expiresAt,
    spawnTimeout,
    lastSpawn,
    minSpawnInterval,
    rapidSpawnPenalty,
    inSnooze,
    idleState,
  } = input;

  if (now >= expiresAt) {
    return { skip: true, reason: 'spawn token already expired' };
  }

  if (!force) {
    if (spawnTimeout !== null && now < spawnTimeout) {
      return { skip: true, reason: 'balloon spawn in timeout' };
    }

    if (lastSpawn && now - lastSpawn < minSpawnInterval) {
      return {
        skip: true,
        reason: 'Spawned too recently, setting timeout',
        spawnTimeout: now + rapidSpawnPenalty,
      };
    }

    if (inSnooze) {
      return { skip: true, reason: 'In snooze' };
    }

    if (idleState !== 'active') {
      return { skip: true, reason: 'Browser is idle' };
    }
  }

  return { skip: false };
}
