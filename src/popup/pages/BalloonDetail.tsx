import { CalendarDays, Gift } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  formatSeason,
  metadataFromClass,
  mergeMetadata,
} from '@/balloon-metadata';
import BalloonPreview from '@/components/BalloonPreview';
import Main from '@/components/Main';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import useBalloonMetadata from '@/popup/hooks/useBalloonMetadata';
import remote from '@/remote';
import { getBalloonClass } from '@/resolve-balloon';

export default () => {
  const { balloonName } = useParams<{ balloonName: string }>();
  const navigate = useNavigate();
  const metadataList = useBalloonMetadata();
  const [count, setCount] = useState<number | null>(null);

  const BalloonClass = balloonName ? getBalloonClass(balloonName) : undefined;
  const balloon = useMemo(
    () => (BalloonClass ? new BalloonClass() : null),
    [BalloonClass]
  );

  useEffect(() => {
    if (!BalloonClass) navigate('/discovery', { replace: true });
  }, [BalloonClass, navigate]);

  useEffect(() => {
    if (!balloonName) return;

    let active = true;
    const fetchCount = async () => {
      try {
        const { scores } = await remote.getScores();
        const score = scores.find(
          (item) => item.name.toLowerCase() === balloonName.toLowerCase()
        );
        if (active) setCount(score?.count ?? 0);
      } catch (e) {
        if (active) setCount(0);
      }
    };
    fetchCount();

    return () => {
      active = false;
    };
  }, [balloonName]);

  if (!BalloonClass || !balloon) return null;

  const fallback = metadataFromClass(balloon.name, BalloonClass);
  const metadata = mergeMetadata(
    fallback,
    metadataList.find(
      (item) => item.name.toLowerCase() === fallback.name.toLowerCase()
    )
  );

  if (count === null)
    return (
      <Main>
        <section className="flex flex-col items-center gap-3 py-2 text-center">
          <BalloonPreview balloon={balloon} className="size-24" />

          <div className="flex flex-col items-center gap-1">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>

          <div className="flex gap-1">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>

          <div className="flex flex-col items-center gap-1">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </section>
      </Main>
    );

  if (count === 0)
    return (
      <Main>
        <section className="flex flex-col items-center gap-3 py-6 text-center">
          <BalloonPreview
            balloon={balloon}
            className="size-20 opacity-75 brightness-0"
          />
          <h2 className="text-lg font-semibold">Not discovered yet</h2>
          <p className="text-sm text-muted-foreground">
            Pop a {metadata.name} balloon to unlock its details.
          </p>
        </section>
      </Main>
    );

  return (
    <Main>
      <section className="flex flex-col items-center gap-3 py-2 text-center">
        <BalloonPreview balloon={balloon} className="size-24" />

        <div>
          <h2 className="text-lg font-semibold capitalize">
            {metadata.name} balloon
          </h2>
          <p className="text-sm text-muted-foreground">
            {count} {count === 1 ? 'pop' : 'pops'}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-1">
          <Badge variant="secondary" className="gap-1">
            <Gift className="size-3" />+{metadata.value} reward
          </Badge>
          <Badge variant="outline" className="gap-1">
            <CalendarDays className="size-3" />
            {metadata.season ? formatSeason(metadata.season) : 'All year'}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground">
          {metadata.description || 'No description available.'}
        </p>
      </section>
    </Main>
  );
};
