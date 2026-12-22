/**
 * Where the friend can install Pop-a-loon. The README has install buttons for
 * every supported browser; the friend may not use the same browser as the
 * player, so a store link of the player's browser would not do.
 */
export const CHALLENGE_URL = 'https://github.com/SimonStnn/pop-a-loon#readme';

export type ChallengeStats = {
  /** All the balloons the player has popped. */
  count: number;
  /** Position on the leaderboard the player is looking at. */
  rank: number;
  /** Whether that is the leaderboard of this month or of all time. */
  monthly?: boolean;
};

/**
 * The text a player sends to a friend. It leaves out the username on purpose:
 * the player decides who they are to the person they send it to.
 */
export function buildChallengeText(
  { count, rank, monthly = false }: ChallengeStats,
  url: string = CHALLENGE_URL
): string {
  // A rank says nothing about someone who has not popped anything yet.
  if (count === 0) {
    return `I just started popping balloons with Pop-a-loon! Think you can beat me? ${url}`;
  }

  const format = (value: number) => value.toLocaleString('en-US');
  const balloons = count === 1 ? 'balloon' : 'balloons';
  const leaderboard = monthly
    ? "this month's leaderboard"
    : 'the all-time leaderboard';

  return `I popped ${format(count)} ${balloons} with Pop-a-loon and I'm #${format(rank)} on ${leaderboard}! Think you can beat me? ${url}`;
}
