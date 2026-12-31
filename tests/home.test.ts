import {
  describeStreak,
  describeWeek,
  lastWeekStart,
  placeInRanking,
  weeklyPops,
} from '@/popup/home';
import type { HistoryNode, User } from '@/const';

// A Tuesday.
const now = new Date('2026-12-29T15:00:00Z');

/** History with the given pops per day, the last one being today. */
const history = (...pops: number[]): HistoryNode[] =>
  pops.map((count, i) => ({
    date: new Date(Date.UTC(2026, 11, 29 - (pops.length - 1 - i))),
    pops: (count ? { default: count } : {}) as HistoryNode['pops'],
  }));

const user = (id: string, count: number): User => ({
  id,
  username: id,
  count,
  updatedAt: '',
  createdAt: '',
});

describe('lastWeekStart', () => {
  test.each([
    ['2026-12-28T00:00:00Z', '2026-12-21T00:00:00.000Z'],
    ['2026-12-29T15:00:00Z', '2026-12-21T00:00:00.000Z'],
    ['2027-01-03T23:59:59Z', '2026-12-21T00:00:00.000Z'],
  ])('on %p is %p', (date, expected) => {
    expect(lastWeekStart(new Date(date)).toISOString()).toBe(expected);
  });
});

describe('describeStreak', () => {
  test.each([
    [undefined, null],
    [0, null],
    [1, null],
    [2, '2 days in a row'],
    [100, '100 days in a row'],
  ])('describes %p as %p', (days, expected) => {
    expect(describeStreak(days)).toBe(expected);
  });
});

describe('weeklyPops', () => {
  test('splits the weeks on Monday', () => {
    // Sunday 20 to Tuesday 29 December.
    expect(weeklyPops(history(9, 1, 1, 1, 1, 1, 1, 1, 3, 2), now)).toEqual({
      thisWeek: 5,
      lastWeek: 7,
    });
  });

  test('puts a Sunday at the end of its week', () => {
    const sunday = new Date('2026-12-27T23:00:00Z');
    expect(weeklyPops(history(5, 4, 3, 0, 0), sunday)).toEqual({
      thisWeek: 12,
      lastWeek: 0,
    });
  });

  test('adds up all balloon types', () => {
    const day = { date: now, pops: { default: 2, gold: 1 } } as HistoryNode;
    expect(weeklyPops([day], now).thisWeek).toBe(3);
  });
});

describe('describeWeek', () => {
  test.each([
    [{ thisWeek: 14, lastWeek: 15 }, '2 more to beat last week'],
    [{ thisWeek: 15, lastWeek: 15 }, '1 more to beat last week'],
    [{ thisWeek: 16, lastWeek: 15 }, 'You beat last week: 16 against 15'],
    [{ thisWeek: 1, lastWeek: 0 }, '1 pop this week'],
    [{ thisWeek: 0, lastWeek: 0 }, null],
  ])('describes %j as %p', (weeks, expected) => {
    expect(describeWeek(weeks)).toBe(expected);
  });
});

describe('placeInRanking', () => {
  const summary = (rank: number, self: User, topUsers: User[]) =>
    placeInRanking(rank, self, topUsers).map((row) => [row.rank, row.id]);

  test('shows the places around the player', () => {
    const me = user('me', 28);
    const around = [user('a', 40), user('b', 31), me, user('c', 25)];
    expect(summary(12, me, around)).toEqual([
      [11, 'b'],
      [12, 'me'],
      [13, 'c'],
    ]);
  });

  test('shows the next two when the player is first', () => {
    const me = user('me', 28);
    expect(summary(1, me, [me, user('a', 9), user('b', 8)])).toEqual([
      [1, 'me'],
      [2, 'a'],
      [3, 'b'],
    ]);
  });

  test('shows the two above when the player is last', () => {
    const me = user('me', 1);
    expect(summary(12, me, [user('a', 9), user('b', 8), me])).toEqual([
      [10, 'a'],
      [11, 'b'],
      [12, 'me'],
    ]);
  });

  test('gives equal counts the same rank, in whatever order they come', () => {
    const me = user('me', 5);
    const around = [user('a', 9), user('b', 8), user('c', 5), me];
    expect(summary(3, me, around)).toEqual([
      [2, 'b'],
      [3, 'me'],
      [3, 'c'],
    ]);
  });

  test('works when the player is the only one', () => {
    const me = user('me', 5);
    expect(summary(1, me, [me])).toEqual([[1, 'me']]);
  });

  test('uses the count from the ranking, not a newer one', () => {
    const rows = placeInRanking(2, user('me', 12), [
      user('a', 10),
      user('me', 9),
    ]);
    expect(rows.map((row) => row.count)).toEqual([10, 9]);
  });
});
