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
  storeUrl: string
): string {
  // A rank says nothing about someone who has not popped anything yet.
  if (count === 0) {
    return `I just started popping balloons with Pop-a-loon! Think you can beat me? ${storeUrl}`;
  }

  const format = (value: number) => value.toLocaleString('en-US');
  const balloons = count === 1 ? 'balloon' : 'balloons';
  const leaderboard = monthly
    ? "this month's leaderboard"
    : 'the all-time leaderboard';

  return `I popped ${format(count)} ${balloons} with Pop-a-loon and I'm #${format(rank)} on ${leaderboard}! Think you can beat me? ${storeUrl}`;
}
