import { PartyPopper } from 'lucide-react';
import React from 'react';
import { formatSeasonRemaining, goalProgress } from '@/popup/party';
import { cn } from '@/utils';
import type { Party } from '@/const';

/** Balloons and confetti in the corner of the card. Decoration only. */
const Decoration = () => (
  <svg
    viewBox="0 0 120 64"
    className="pointer-events-none absolute right-2 top-1 h-16"
    aria-hidden="true"
  >
    {[
      { x: 38, y: 27, color: '#fcd34d', delay: '0s' },
      { x: 66, y: 18, color: '#fda4af', delay: '-1s' },
      { x: 94, y: 25, color: '#7dd3fc', delay: '-2s' },
    ].map(({ x, y, color, delay }) => (
      <g
        key={color}
        className="motion-safe:animate-float"
        style={{ animationDelay: delay }}
      >
        <path
          d={`M${x} ${y + 15}q-5 9 0 20`}
          fill="none"
          stroke="white"
          strokeOpacity="0.6"
        />
        <path
          d={`M${x} ${y + 12}l-3 5h6z`}
          fill={color}
          strokeLinejoin="round"
        />
        <ellipse cx={x} cy={y} rx="11" ry="13.5" fill={color} />
        <ellipse
          cx={x - 4}
          cy={y - 5}
          rx="2.5"
          ry="4"
          fill="white"
          fillOpacity="0.6"
          transform={`rotate(25 ${x - 4} ${y - 5})`}
        />
      </g>
    ))}
    <g>
      <rect
        x="6"
        y="14"
        width="6"
        height="3"
        fill="#7dd3fc"
        transform="rotate(30 9 15)"
      />
      <rect
        x="17"
        y="42"
        width="6"
        height="3"
        fill="#fda4af"
        transform="rotate(-25 20 43)"
      />
      <rect
        x="50"
        y="4"
        width="6"
        height="3"
        fill="#86efac"
        transform="rotate(-40 53 5)"
      />
      <rect
        x="110"
        y="6"
        width="6"
        height="3"
        fill="#fcd34d"
        transform="rotate(50 113 7)"
      />
      <rect
        x="107"
        y="46"
        width="6"
        height="3"
        fill="#86efac"
        transform="rotate(-20 110 47)"
      />
      <circle cx="22" cy="8" r="2" fill="#fcd34d" />
      <circle cx="80" cy="6" r="2" fill="#fcd34d" />
      <circle cx="52" cy="50" r="2" fill="#7dd3fc" />
      <circle cx="80" cy="48" r="2" fill="#86efac" />
    </g>
  </svg>
);

/** This week's score and goal. Turns festive once the goal is reached. */
export default ({ party }: { party: Party }) => {
  const reached = party.seasonGoal > 0 && party.seasonCount >= party.seasonGoal;
  const muted = !reached && 'text-muted-foreground';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg p-3',
        reached
          ? 'bg-gradient-to-r from-violet-700 to-rose-600 text-white'
          : 'bg-secondary'
      )}
    >
      {reached && <Decoration />}
      <p className={cn('text-xs', muted)}>Popped this week</p>
      <p className="text-3xl font-bold leading-tight">
        {party.seasonCount.toLocaleString('en-US')}
      </p>
      <div className={cn('mt-1 flex justify-between text-xs', muted)}>
        {reached ? (
          <span className="flex items-center gap-1 text-sm font-semibold">
            <PartyPopper size={16} aria-hidden="true" />
            Weekly goal reached!
          </span>
        ) : (
          <span>Weekly goal {party.seasonGoal.toLocaleString('en-US')}</span>
        )}
        <span className="self-end">
          {formatSeasonRemaining(party.seasonEndsAt)}
        </span>
      </div>
      <div
        className={cn(
          'mt-1 h-2 overflow-hidden rounded-full',
          !reached && 'bg-background'
        )}
        role="progressbar"
        aria-label="Weekly goal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={goalProgress(party)}
      >
        <div
          className={cn(
            'h-full rounded-full',
            reached ? 'bg-amber-300' : 'bg-primary'
          )}
          style={{ width: `${goalProgress(party)}%` }}
        />
      </div>
    </div>
  );
};
