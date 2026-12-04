import { ClassValue } from 'clsx';
import { Play } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Balloons from '@/balloons';
import BalloonPreview from '@/components/BalloonPreview';
import Main from '@/components/Main';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BalloonInstance,
  BalloonName,
  DEV_NOREMOTE,
  RemoteResponse,
  SpawnBalloonNowResponse,
} from '@/const';
import remote from '@/remote';
import { cn, sendMessage } from '@/utils';

type Balloon = RemoteResponse['scores']['scores'][0] & {
  balloon: BalloonInstance;
};

const balloons = Object.values(Balloons).sort(
  (a, b) => a.spawn_chance - b.spawn_chance
);

const Balloon = (props: { className?: ClassValue } & Balloon) => {
  const [isSpawning, setIsSpawning] = useState(false);

  const handleSpawnClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpawning) return;
    setIsSpawning(true);
    try {
      const res = (await sendMessage({
        action: 'spawnBalloonNow',
        balloonType: props.name,
      })) as SpawnBalloonNowResponse | undefined;
      // sendMessage swallows errors and may return undefined; keep UI responsive.
      if (res?.ok === false) {
        console.debug('Manual spawn did not complete', res.reason);
      }
    } finally {
      setIsSpawning(false);
    }
  };

  const content = (
    <>
      {props.count === 0 ? (
        <h2 className="text-base font-semibold">???</h2>
      ) : (
        <>
          <h2 className="text-sm text-muted-foreground">
            <span className="capitalize">{props.name}</span> balloon
          </h2>
          <p className="text-base font-semibold">
            {props.count} {props.count === 1 ? 'pop' : 'pops'}
          </p>
        </>
      )}
      {DEV_NOREMOTE && (
        <button
          onClick={handleSpawnClick}
          disabled={isSpawning}
          className="relative z-10 flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          title="Spawn this balloon (dev only)"
        >
          <Play className="size-3" />
          {isSpawning ? 'Spawning...' : 'Spawn'}
        </button>
      )}
      <BalloonPreview
        balloon={props.balloon}
        className={props.count === 0 ? 'opacity-75 brightness-0' : undefined}
      />
    </>
  );

  const className = cn(
    'flex flex-col-reverse items-center py-4',
    props.className
  );

  if (props.count === 0) return <div className={className}>{content}</div>;

  return (
    <Link
      to={`/discovery/${props.balloon.name}`}
      className={className}
      aria-label={`View ${props.name} balloon details`}
    >
      {content}
    </Link>
  );
};

export default () => {
  const [scores, setScores] = useState<Balloon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const res = await remote.getScores();

      setScores([
        ...balloons.map((BalloonClass) => {
          const instance = new BalloonClass();
          const score = res.scores.find(
            (s) => s.name.toLocaleLowerCase() === instance.name.toLowerCase()
          );
          return {
            name: (score?.name ?? instance.name) as BalloonName,
            count: score?.count || 0,
            balloon: instance,
          };
        }),
        ...new Array(0).fill({
          name: 'default',
          count: 0,
          balloon: new Balloons.Default(),
        } satisfies Balloon),
      ]);
      setIsLoading(false);
    };
    fetchData();
  }, []);
  return (
    <Main className="h-[350px]">
      <section className="grid grid-cols-2 gap-2">
        {isLoading
          ? Array(6)
              .fill(1)
              .map((_, i) => <Skeleton key={i} className="h-36" />)
          : scores.map((score, i) => (
              <Balloon
                key={i}
                {...score}
                className="overflow-hidden rounded border"
              />
            ))}
      </section>
    </Main>
  );
};
