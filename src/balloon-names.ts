import type { BalloonName } from '@/const';

/**
 * Every balloon name, without the balloon classes. The background script only
 * needs to check names, and importing the classes would bundle their code.
 * The type forces this list to match the classes in `@/balloons`.
 */
const balloonNames: Record<BalloonName, true> = {
  default: true,
  confetti: true,
  gold: true,
  splitter: true,
  christmas: true,
  fast: true,
  ghost: true,
  disco: true,
  bubble: true,
  firework: true,
};

export function isValidBalloonName(name: unknown): name is BalloonName {
  return (
    typeof name === 'string' &&
    Object.prototype.hasOwnProperty.call(balloonNames, name)
  );
}
