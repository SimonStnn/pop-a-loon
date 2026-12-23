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
import { averagePerMember, describePartyError } from '@/popup/party';
import remote from '@/remote';
import { cn } from '@/utils';
import type { PartyRanking, RemoteResponse } from '@/const';

const LIMIT = 10;

const Row = ({ party, own }: { party: PartyRanking; own?: boolean }) => (
  <TableRow className={cn(own && 'bg-secondary font-semibold')}>
    <TableCell className="p-2 text-right">{party.rank}</TableCell>
    <TableCell className="w-full max-w-0 truncate p-2">{party.name}</TableCell>
    <TableCell className="p-2 text-right">
      {party.seasonCount.toLocaleString('en-US')}
    </TableCell>
    <TableCell className="p-2 text-right text-muted-foreground">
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
      .getPartyLeaderboard(LIMIT)
      .then(setData)
      .catch((e) => {
        log.error('Could not load the party league', e);
        setError(describePartyError(e));
      });
  }, []);

  if (error) {
    return <p className="py-6 text-center text-sm">{error}</p>;
  }

  const ownIsListed =
    data?.ownParty != null &&
    data.topParties.some((party) => party.rank === data.ownParty!.rank);

  return (
    <Table>
      <TableCaption>
        {data && !data.ownParty ? (
          <span className="flex items-center justify-center gap-1">
            Not in a party yet?
            <Button variant="link" className="h-fit p-0" asChild>
              <Link to="/party">Start one</Link>
            </Button>
          </span>
        ) : (
          'This week. Resets every Monday at 00:00 UTC.'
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
          ? Array.from({ length: LIMIT }, (_, index) => (
              <TableRow key={index}>
                <TableCell className="p-2" colSpan={4}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : data.topParties.map((party) => (
              <Row
                key={party.rank}
                party={party}
                own={party.rank === data.ownParty?.rank}
              />
            ))}
        {data?.ownParty && !ownIsListed && (
          <>
            <TableRow>
              <TableCell className="p-1 text-center" colSpan={4}>
                …
              </TableCell>
            </TableRow>
            <Row party={data.ownParty} own />
          </>
        )}
      </TableBody>
    </Table>
  );
};
