import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import log from '@/managers/log';
import {
  averagePerMember,
  describePartyError,
  ownPartyPlacement,
} from '@/popup/party';
import remote from '@/remote';
import { cn } from '@/utils';
import type { PartyRanking, RemoteResponse } from '@/const';

const SKELETON_ROWS = 10;

const Row = ({ party, own }: { party: PartyRanking; own?: boolean }) => (
  <TableRow
    className={cn(own && 'bg-secondary font-semibold')}
    aria-current={own ? 'true' : undefined}
  >
    <TableCell className="px-2 py-1 text-right">{party.rank}</TableCell>
    <TableCell className="w-full max-w-0 truncate px-2 py-1">
      {party.name}
      {own && <span className="sr-only"> (your party)</span>}
    </TableCell>
    <TableCell className="px-2 py-1 text-right">
      {party.seasonCount.toLocaleString('en-US')}
    </TableCell>
    <TableCell className="px-2 py-1 text-right text-muted-foreground">
      {averagePerMember(party).toLocaleString('en-US')}
    </TableCell>
  </TableRow>
);

/** This week's party league: the top parties and the player's own party. */
export default () => {
  const [data, setData] = useState<RemoteResponse['partyLeaderboard'] | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    remote
      .getPartyLeaderboard()
      .then(setData)
      .catch((e) => {
        log.error('Could not load the party league', e);
        setError(describePartyError(e));
      });
  }, []);

  if (error) {
    return <p className="py-6 text-center text-sm">{error}</p>;
  }

  const placement = data ? ownPartyPlacement(data) : 'none';

  return (
    <Table>
      <TableCaption className="mt-2 text-xs">
        Updated every minute. Resets Monday 00:00 UTC.
        {data && !data.ownParty && (
          <span className="mt-1 flex items-center justify-center gap-1">
            Not in a party yet?
            <Button variant="link" className="h-fit p-0 text-xs" asChild>
              <Link to="/party">Start one</Link>
            </Button>
          </span>
        )}
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="h-8 px-2 text-right">#</TableHead>
          <TableHead className="h-8 w-full px-2">Party</TableHead>
          <TableHead className="h-8 px-2 text-right">Pops</TableHead>
          <TableHead
            className="h-8 whitespace-nowrap px-2 text-right"
            title="Pops per member"
          >
            Avg
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!data
          ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <TableRow key={index}>
                <TableCell className="px-2 py-1.5" colSpan={4}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : data.topParties.length === 0 && (
              <TableRow>
                <TableCell
                  className="p-2 text-center text-muted-foreground"
                  colSpan={4}
                >
                  No party has popped yet this week
                </TableCell>
              </TableRow>
            )}
        {data &&
          data.topParties.map((party) => (
            <Row
              key={party.rank}
              party={party}
              own={party.rank === data.ownParty?.rank}
            />
          ))}
        {placement === 'afterGap' && (
          <TableRow>
            <TableCell className="p-0 text-center" colSpan={4}>
              …
            </TableCell>
          </TableRow>
        )}
        {data?.ownParty && placement !== 'listed' && (
          <Row party={data.ownParty} own />
        )}
      </TableBody>
    </Table>
  );
};
