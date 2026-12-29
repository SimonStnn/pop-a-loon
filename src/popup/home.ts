import type { HistoryNode, RemoteResponse, User } from '@/const';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Days of history the home screen loads, today included. The backend answers
 * per day for at most 31 days; a longer range comes back in weeks.
 */
export const HISTORY_DAYS = 31;

/** A single day is not a streak yet. */
export const MIN_STREAK = 2;

const startOfDayUtc = (date: Date) =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** Where the history for the home screen starts. */
export const historyStart = (now: Date = new Date()): Date =>
  new Date(startOfDayUtc(now) - (HISTORY_DAYS - 1) * DAY_MS);

/** Balloons popped per UTC day, by the start of that day. */
const popsPerDay = (history: HistoryNode[]): Map<number, number> => {
  const days = new Map<number, number>();
  for (const { date, pops } of history) {
    const day = startOfDayUtc(date);
    const total = Object.values(pops).reduce((sum, count) => sum + count, 0);
    days.set(day, (days.get(day) ?? 0) + total);
  }
  return days;
};

/**
 * Days in a row with a pop, in UTC like the rest of the game. Today only counts
 * once something is popped, but does not end the streak while it can still
 * happen.
 */
export function currentStreak(
  history: HistoryNode[],
  now: Date = new Date()
): {
  days: number;
  /** It may have started before the history. */ capped: boolean;
} {
  const pops = popsPerDay(history);
  const start = historyStart(now).getTime();
  let day = startOfDayUtc(now);
  if (!pops.get(day)) day -= DAY_MS;

  let days = 0;
  while (day >= start && pops.get(day)) {
    days++;
    day -= DAY_MS;
  }
  return { days, capped: days > 0 && day < start };
}

/** Balloons popped this week and last week. Weeks start on Monday, in UTC. */
export function weeklyPops(
  history: HistoryNode[],
  now: Date = new Date()
): { thisWeek: number; lastWeek: number } {
  const today = startOfDayUtc(now);
  const monday = today - ((now.getUTCDay() + 6) % 7) * DAY_MS;
  let thisWeek = 0;
  let lastWeek = 0;
  for (const [day, count] of popsPerDay(history)) {
    if (day >= monday) thisWeek += count;
    else if (day >= monday - 7 * DAY_MS) lastWeek += count;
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

export function describeStreak(
  streak: ReturnType<typeof currentStreak>
): string | null {
  if (streak.days < MIN_STREAK) return null;
  return `${streak.days}${streak.capped ? '+' : ''} days in a row`;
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
