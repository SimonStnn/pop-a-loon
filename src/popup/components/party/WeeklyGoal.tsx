import { Crown, PartyPopper } from 'lucide-react';
import React from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  assignMemberColors,
  formatSeasonRemaining,
  formerMembersCount,
} from '@/popup/party';
import { cn } from '@/utils';
import type { Party } from '@/const';

const FORMER_COLOR = '#a1a1aa';

const Entry = (props: {
  color: string;
  name: string;
  count: number;
  bold?: boolean;
  children?: React.ReactNode;
}) => (
  <li className="flex items-center gap-2">
    <span
      className="h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: props.color }}
      aria-hidden="true"
    />
    <span className="flex min-w-0 flex-1 items-center gap-1">
      <span
        className={cn('truncate', props.bold && 'font-semibold')}
        title={props.name}
      >
        {props.name}
      </span>
      {props.children}
    </span>
    <span className="text-xs tabular-nums text-muted-foreground">
      {props.count.toLocaleString('en-US')}
    </span>
  </li>
);

/**
 * This week's goal as one bar that the whole party fills. Every member has
 * their own part of the bar, in the color next to their name.
 */
export default ({ party, selfId }: { party: Party; selfId: string }) => {
  const { seasonCount, seasonGoal } = party;
  const reached = seasonGoal > 0 && seasonCount >= seasonGoal;
  const toGo = seasonGoal - seasonCount;
  const colors = assignMemberColors(party.members);
  const members = [...party.members].sort(
    (a, b) => b.seasonCount - a.seasonCount
  );
  const former = formerMembersCount(party);
  // Past the goal the bar stays full and shows everyone's share.
  const total = Math.max(seasonGoal, seasonCount, 1);

  const parts = [
    ...members.map((member) => ({
      id: member.id,
      count: member.seasonCount,
      color: colors[member.id],
    })),
    { id: 'former', count: former, color: FORMER_COLOR },
  ].filter((part) => part.count > 0);

  return (
    <section aria-label="Weekly goal">
      <div className="text-center">
        <p className="text-4xl font-bold tabular-nums leading-none">
          {(toGo > 0 ? toGo : seasonCount).toLocaleString('en-US')}
        </p>
        <p className="mt-1 flex items-center justify-center gap-1 text-sm">
          {reached ? (
            <>
              <PartyPopper
                size={16}
                className="text-amber-400"
                aria-hidden="true"
              />
              <span className="font-semibold">Weekly goal reached!</span>
            </>
          ) : toGo > 0 ? (
            `${toGo === 1 ? 'pop' : 'pops'} to go together`
          ) : (
            'popped this week'
          )}
        </p>
      </div>

      <div
        className="mt-3 flex h-6 gap-0.5 overflow-hidden rounded-md bg-secondary"
        role="progressbar"
        aria-label="Weekly goal"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={seasonCount}
      >
        {parts.map((part) => (
          <div
            key={part.id}
            // Even a single pop shows.
            className="min-w-1"
            style={{
              width: `${(part.count / total) * 100}%`,
              backgroundColor: part.color,
            }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
        <span>
          {seasonCount.toLocaleString('en-US')}
          {seasonGoal > 0 && ` of ${seasonGoal.toLocaleString('en-US')}`}
        </span>
        <span>{formatSeasonRemaining(party.seasonEndsAt)}</span>
      </div>

      <TooltipProvider>
        <ul
          className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm"
          aria-label="Members"
        >
          {members.map((member) => (
            <Entry
              key={member.id}
              color={colors[member.id]}
              name={member.id === selfId ? 'You' : member.username}
              count={member.seasonCount}
              bold={member.id === selfId}
            >
              {member.id === party.hostId && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={0}
                      aria-label="Party host"
                      className="shrink-0 rounded-sm text-muted-foreground"
                    >
                      <Crown size={12} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-56 text-xs">
                    Party host: can rename the party, remove members and make a
                    new invite code.
                  </TooltipContent>
                </Tooltip>
              )}
            </Entry>
          ))}
          {former > 0 && (
            <Entry color={FORMER_COLOR} name="Ex-members" count={former} />
          )}
        </ul>
      </TooltipProvider>
    </section>
  );
};
