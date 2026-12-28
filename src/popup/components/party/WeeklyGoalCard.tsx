import { PartyPopper } from 'lucide-react';
import React from 'react';
import { formatSeasonRemaining, goalProgress } from '@/popup/party';
import { cn } from '@/utils';
import type { Party } from '@/const';

/** This week's score and goal. The bar turns gold once the goal is reached. */
export default ({ party }: { party: Party }) => {
  const reached = party.seasonGoal > 0 && party.seasonCount >= party.seasonGoal;

  return (
    <div className="rounded-lg bg-secondary p-3">
      <p className="text-xs text-muted-foreground">Popped this week</p>
      <p className="text-3xl font-bold leading-tight">
        {party.seasonCount.toLocaleString('en-US')}
      </p>
      <div className="mt-1 flex items-end justify-between text-xs text-muted-foreground">
        {reached ? (
          <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
            <PartyPopper size={16} className="text-gold" aria-hidden="true" />
            Weekly goal reached!
          </span>
        ) : (
          <span>Weekly goal {party.seasonGoal.toLocaleString('en-US')}</span>
        )}
        <span>{formatSeasonRemaining(party.seasonEndsAt)}</span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-background"
        role="progressbar"
        aria-label="Weekly goal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={goalProgress(party)}
      >
        <div
          className={cn(
            'h-full rounded-full',
            reached ? 'bg-gold' : 'bg-primary'
          )}
          style={{ width: `${goalProgress(party)}%` }}
        />
      </div>
    </div>
  );
};
