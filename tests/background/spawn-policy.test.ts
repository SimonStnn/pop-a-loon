import { evaluateSpawnGate } from '@/background/spawn-policy';
import { isValidBalloonName } from '@/resolve-balloon';

describe('evaluateSpawnGate', () => {
  const baseInput = {
    force: false,
    now: 1000,
    expiresAt: 2000,
    spawnTimeout: null as number | null,
    lastSpawn: null as number | null | undefined,
    minSpawnInterval: 5000,
    rapidSpawnPenalty: 300000,
    inSnooze: false,
    idleState: 'active',
  };

  test('expired token skips even with force:true', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        force: true,
        now: 2000,
        expiresAt: 2000,
      })
    ).toEqual({ skip: true, reason: 'spawn token already expired' });

    expect(
      evaluateSpawnGate({
        ...baseInput,
        force: true,
        now: 2001,
        expiresAt: 2000,
      })
    ).toEqual({ skip: true, reason: 'spawn token already expired' });
  });

  test('force:true proceeds despite timeout/recent/snooze/idle', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        force: true,
        now: 1000,
        spawnTimeout: 5000,
        lastSpawn: 900,
        minSpawnInterval: 5000,
        inSnooze: true,
        idleState: 'idle',
      })
    ).toEqual({ skip: false });
  });

  test('non-force: timeout skip', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        spawnTimeout: 1500,
        now: 1000,
      })
    ).toEqual({ skip: true, reason: 'balloon spawn in timeout' });
  });

  test('non-force: recent skip returns updated spawnTimeout', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        now: 10000,
        expiresAt: 20000,
        lastSpawn: 7000,
        minSpawnInterval: 5000,
        rapidSpawnPenalty: 300000,
      })
    ).toEqual({
      skip: true,
      reason: 'Spawned too recently, setting timeout',
      spawnTimeout: 310000,
    });
  });

  test('non-force: snooze skip', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        inSnooze: true,
      })
    ).toEqual({ skip: true, reason: 'In snooze' });
  });

  test('non-force: idle skip', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        idleState: 'idle',
      })
    ).toEqual({ skip: true, reason: 'Browser is idle' });

    expect(
      evaluateSpawnGate({
        ...baseInput,
        idleState: 'locked',
      })
    ).toEqual({ skip: true, reason: 'Browser is idle' });
  });

  test('non-force: clean state proceeds', () => {
    expect(
      evaluateSpawnGate({
        ...baseInput,
        now: 10000,
        expiresAt: 20000,
        lastSpawn: 1000,
        minSpawnInterval: 5000,
        spawnTimeout: 9999,
        inSnooze: false,
        idleState: 'active',
      })
    ).toEqual({ skip: false });
  });
});

describe('isValidBalloonName', () => {
  test('accepts a real balloon name', () => {
    expect(isValidBalloonName('default')).toBe(true);
  });

  test('rejects invalid values', () => {
    expect(isValidBalloonName(undefined)).toBe(false);
    expect(isValidBalloonName('not-a-balloon')).toBe(false);
    expect(isValidBalloonName('constructor')).toBe(false);
    expect(isValidBalloonName('__proto__')).toBe(false);
  });
});
