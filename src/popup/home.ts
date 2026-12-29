import type { HistoryNode, RemoteResponse, User } from '@/const';

const DAY_MS = 24 * 60 * 60 * 1000;

/** A single day is not a streak yet. */
export const MIN_STREAK = 2;

/** Weeks start on Monday, in UTC, like party seasons. */
const weekStart = (now: Date): number =>
  Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
  ((now.getUTCDay() + 6) % 7) * DAY_MS;

/** Where last week starts, and so the history for the home screen. */
export const lastWeekStart = (now: Date = new Date()): Date =>
  new Date(weekStart(now) - 7 * DAY_MS);

/** Balloons popped this week and last week. */
export function weeklyPops(
  history: HistoryNode[],
  now: Date = new Date()
): { thisWeek: number; lastWeek: number } {
  let thisWeek = 0;
  let lastWeek = 0;
  for (const { date, pops } of history) {
    const total = Object.values(pops).reduce((sum, count) => sum + count, 0);
    if (date.getTime() >= weekStart(now)) thisWeek += total;
    else if (date >= lastWeekStart(now)) lastWeek += total;
  }
  return { thisWeek, lastWeek };
}

/** The player's goal for this week, or `null` when there is nothing to say. */
export function describeWeek(weeks: {
  thisWeek: number;
  lastWeek: number;
}): string | null {
  const { thisWeek, lastWeek } = weeks;
  if (lastWeek > 0) {
    return thisWeek > lastWeek
      ? `You beat last week: ${thisWeek} against ${lastWeek}`
      : `${lastWeek - thisWeek + 1} more to beat last week`;
  }
  if (thisWeek === 0) return null;
  return `${thisWeek} ${thisWeek === 1 ? 'pop' : 'pops'} this week`;
}

/** Missing while the backend does not keep streaks, or before the first pop. */
export function describeStreak(days: number | undefined): string | null {
  if (days === undefined || days < MIN_STREAK) return null;
  return `${days.toLocaleString('en-US')} days in a row`;
}

export type RankRow = {
  id: string;
  rank: number;
  /** Missing on the player's own row. */
  username?: string;
  count: number;
  isSelf: boolean;
};

/** How many places above the player to load; also enough for the last place. */
const PLACES_ABOVE = 2;

/** The page of the leaderboard to load around a rank. */
export const rankWindow = (rank: number) => ({
  skip: Math.max(0, rank - 1 - PLACES_ABOVE),
  limit: 5,
});

/**
 * The player and the places right next to them, three rows if there are that
 * many. Players with equal counts share a rank and come back in any order, so
 * the player goes first among their equals: that place matches their rank.
 *
 * @param topUsers The players in `rankWindow(rank)`.
 */
export function placeInRanking(
  rank: number,
  self: User,
  topUsers: RemoteResponse['leaderboard']['topUsers']
): RankRow[] {
  const { skip } = rankWindow(rank);
  const others = topUsers.filter((user) => user.id !== self.id);
  // The ranking is cached for a minute, so prefer the player's count in it: a
  // newer one could be higher than that of the player above them.
  const count = topUsers.find((user) => user.id === self.id)?.count;
  const index = rank - 1 - skip;

  const rows: RankRow[] = [
    ...others.slice(0, index),
    { ...self, count: count ?? self.count },
    ...others.slice(index),
  ].map((user, i) => ({
    id: user.id,
    rank: user.count === count ? rank : skip + i + 1,
    username: user.username,
    count: user.count,
    isSelf: user.id === self.id,
  }));

  const first = Math.max(0, Math.min(index - 1, rows.length - 3));
  return rows.slice(first, first + 3);
}
