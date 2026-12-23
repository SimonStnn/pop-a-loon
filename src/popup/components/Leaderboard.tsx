import { type ClassValue } from 'clsx';
import { Medal, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ChallengeLink from '@/components/ChallengeLink';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { RemoteResponse } from '@/const';
import PartyLeaderboard from '@/popup/components/party/PartyLeaderboard';
import remote from '@/remote';
import { cn } from '@/utils';

const limit = 10;
const maxPages = 10;

enum LeaderboardType {
  OVERALL = 'All time',
  MONTHLY = 'Monthly',
  PARTIES = 'Parties',
}

const TextSkeleton = ({ className }: { className: ClassValue }) => {
  return <Skeleton className={cn('mt-1 h-4', className)} />;
};

type Leaderboard = RemoteResponse['leaderboard'];

const startOfMonthUtc = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
};

const loadingBody = new Array(limit).fill(0).map((_, index) => (
  <TableRow key={index}>
    <TableCell className="p-2 text-right">
      <TextSkeleton className="w-4" />
    </TableCell>
    <TableCell className="w-full p-2">
      <TextSkeleton className="w-20" />
    </TableCell>
    <TableCell className="p-2">
      <TextSkeleton className="w-8" />
    </TableCell>
  </TableRow>
));

const Caption = ({
  isLoading,
  data,
  monthly,
}: {
  isLoading: boolean;
  data: Leaderboard;
  monthly: boolean;
}) => {
  if (isLoading) {
    return <TextSkeleton className="w-16" />;
  }

  if (data.rank === null && data.user.username === undefined) {
    return (
      <p className="text-balance">
        Set your username in{' '}
        <Button variant={'link'} className="h-fit p-0 font-normal" asChild>
          <Link to="/settings?tab=account">settings</Link>
        </Button>{' '}
        to view your position on the leaderboard.
      </p>
    );
  }

  // The server only ranks players with pops in this period.
  if (data.rank === null || data.rank === undefined) {
    return (
      <p className="text-balance">
        {monthly
          ? 'Pop a balloon this month to get on this leaderboard.'
          : 'Pop a balloon to get on the leaderboard.'}
      </p>
    );
  }

  return <p>You are #{data.rank}!</p>;
};

const PageNavigation = ({
  isLoading,
  data,
  page,
  setPage,
  monthly,
}: {
  isLoading: boolean;
  data: Leaderboard;
  page: number;
  setPage: (page: number) => void;
  monthly: boolean;
}) => (
  <span className="flex items-center">
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={'ghost'}
            size={'icon'}
            aria-label="Previous page"
            disabled={isLoading || page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="pr-0.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Previous page</TooltipContent>
      </Tooltip>
      <span className="flex flex-grow flex-col items-center">
        <Caption isLoading={isLoading} data={data} monthly={monthly} />
        {!isLoading && data.rank && (
          <ChallengeLink rank={data.rank} monthly={monthly} />
        )}
      </span>
      {data.rank && data.rank <= limit * maxPages && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={'ghost'}
              className="w-10 p-0"
              aria-label="Go to my rank"
              disabled={
                isLoading || Math.floor((data.rank - 1) / 10) + 1 === page
              }
              onClick={() =>
                setPage(
                  data.rank
                    ? Math.min(maxPages, Math.ceil(data.rank / limit))
                    : page
                )
              }
            >
              <Medal />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Go to my rank</TooltipContent>
        </Tooltip>
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={'ghost'}
            className="w-10 p-0"
            aria-label="Next page"
            disabled={isLoading || page >= maxPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="pl-0.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Next page</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </span>
);

export default () => {
  const [data, setData] = useState({} as Leaderboard);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [monthly, setMonthly] = useState(false);
  const [parties, setParties] = useState(false);

  useEffect(() => {
    if (parties) return;
    const fetchData = async () => {
      setIsLoading(true);
      const result = await remote.getLeaderboard(
        limit,
        (page - 1) * limit,
        monthly ? startOfMonthUtc() : null
      );
      setData(result);
      setIsLoading(false);
    };

    fetchData();
  }, [page, monthly, parties]);

  return (
    <>
      <Tabs
        defaultValue={'OVERALL' satisfies keyof typeof LeaderboardType}
        onValueChange={(value) => {
          const type = LeaderboardType[value as keyof typeof LeaderboardType];
          setMonthly(type === LeaderboardType.MONTHLY);
          setParties(type === LeaderboardType.PARTIES);
          // The other leaderboard has its own pages.
          setPage(1);
        }}
        asChild
      >
        <TabsList>
          {Object.entries(LeaderboardType).map(([key, value]) => (
            <TabsTrigger key={key} value={key} className="flex-grow capitalize">
              {value}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {parties ? (
        <PartyLeaderboard />
      ) : (
        <Table>
          <TableCaption>
            <PageNavigation
              isLoading={isLoading}
              data={data}
              page={page}
              setPage={setPage}
              monthly={monthly}
            />
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="h-8 px-2 text-right">#</TableHead>
              <TableHead className="h-8 w-full px-2">Name</TableHead>
              <TableHead className="h-8 px-2 text-right">Pops</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? loadingBody
              : data.topUsers &&
                data.topUsers.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="p-2 text-right">
                      {(page - 1) * 10 + index + 1}
                    </TableCell>
                    <TableCell className="w-full p-2">
                      {item.username}
                    </TableCell>
                    <TableCell className="p-2 text-right">
                      {item.count}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      )}
    </>
  );
};
