import {
  BarChart3,
  ChevronRight,
  Flame,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { RemoteResponse } from '@/const';
import log from '@/managers/log';
import {
  describeStreak,
  describeWeek,
  lastWeekStart,
  placeInRanking,
  rankWindow,
  weeklyPops,
  type RankRow,
} from '@/popup/home';
import remote from '@/remote';
import { cn, startOfMonthUtc } from '@/utils';

type Place = {
  user: RemoteResponse['leaderboard']['user'];
  rank: number | null;
  rows: RankRow[];
};

/** undefined: not loaded yet; null: could not be loaded. */
type Loaded<T> = T | null | undefined;

const loadPlace = async (): Promise<Place> => {
  const month = startOfMonthUtc();
  // The rank says which part of the leaderboard to load.
  const { user, rank } = await remote.getLeaderboard(1, 0, month);
  if (!rank) return { user, rank: null, rows: [] };
  const { limit, skip } = rankWindow(rank);
  const { topUsers } = await remote.getLeaderboard(limit, skip, month);
  return { user, rank, rows: placeInRanking(rank, user, topUsers) };
};

const loadWeek = async () => {
  const now = new Date();
  const { history } = await remote.getPopHistory(lastWeekStart(now), now);
  return { goal: describeWeek(weeklyPops(history, now)) };
};

const ProgressLink = (props: {
  to: string;
  icon: LucideIcon;
  iconClassName?: string;
  children: React.ReactNode;
}) => (
  <li>
    <Link
      to={props.to}
      className="flex h-10 items-center gap-2.5 rounded-sm text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <props.icon
        size={16}
        className={cn('shrink-0 text-muted-foreground', props.iconClassName)}
      />
      <span className="flex-grow">{props.children}</span>
      <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
    </Link>
  </li>
);

/** The player between the places next to them. Only the line above is a link. */
const Ranking = ({ rank, rows }: { rank: number; rows: RankRow[] }) => (
  <section className="mb-3">
    <h2 className="mb-1 text-center text-sm">
      <Link
        to="/general?tab=monthly"
        className="inline-block rounded-sm px-2 py-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        You are #{rank} this month
      </Link>
    </h2>
    <ol className="text-sm">
      {rows.map((row) => (
        <li
          key={row.id}
          className={cn(
            'flex gap-3 rounded-md px-2.5 py-1.5 tabular-nums',
            row.isSelf && 'bg-secondary font-semibold'
          )}
        >
          <span className="min-w-5 text-right">{row.rank}</span>
          <span className="flex-grow truncate">
            {row.isSelf ? 'You' : row.username}
          </span>
          <span>{row.count.toLocaleString('en-US')}</span>
        </li>
      ))}
    </ol>
  </section>
);

/** The player's place this month, their goal for this week and their streak. */
export default () => {
  const [place, setPlace] = useState<Loaded<Place>>(undefined);
  const [week, setWeek] =
    useState<Loaded<Awaited<ReturnType<typeof loadWeek>>>>(undefined);

  useEffect(() => {
    // Apart from each other, so one failing does not hide the other. The
    // message below the header already says it when the server is down.
    loadPlace()
      .then(setPlace)
      .catch((e) => {
        log.warn('Could not load the place on the leaderboard', e);
        setPlace(null);
      });
    loadWeek()
      .then(setWeek)
      .catch((e) => {
        log.warn('Could not load the pop history', e);
        setWeek(null);
      });
  }, []);

  // Wait for both: rows that come in one by one would push each other around.
  if (place === undefined || week === undefined) {
    return (
      <div className="flex flex-col gap-3 pb-2" aria-hidden="true">
        <Skeleton className="mx-auto h-5 w-44" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-[72px] w-full" />
      </div>
    );
  }

  const streak = describeStreak(place?.user.currentStreak);
  const hasLinks = (place && !place.rank) || week?.goal || streak;

  return (
    <div>
      {place?.rank && <Ranking rank={place.rank} rows={place.rows} />}
      {hasLinks && (
        <ul className="divide-y border-t">
          {place &&
            !place.rank &&
            (place.user.username ? (
              <ProgressLink to="/general?tab=monthly" icon={Trophy}>
                Pop a balloon to rank this month
              </ProgressLink>
            ) : (
              <ProgressLink to="/settings?tab=account" icon={Trophy}>
                Set a username to see your place
              </ProgressLink>
            ))}
          {week?.goal && (
            <ProgressLink to="/statistics?show=own" icon={BarChart3}>
              {week.goal}
            </ProgressLink>
          )}
          {streak && (
            <ProgressLink
              to="/statistics?show=own"
              icon={Flame}
              iconClassName="fill-amber-400 text-orange-600"
            >
              {streak}
            </ProgressLink>
          )}
        </ul>
      )}
    </div>
  );
};
