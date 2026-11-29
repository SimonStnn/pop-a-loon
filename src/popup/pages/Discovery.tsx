import { ClassValue } from 'clsx';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Balloons from '@/balloons';
import BalloonPreview from '@/components/BalloonPreview';
import Main from '@/components/Main';
import { Skeleton } from '@/components/ui/skeleton';
import { BalloonInstance, BalloonName, RemoteResponse } from '@/const';
import remote from '@/remote';
import { cn } from '@/utils';

type Balloon = RemoteResponse['scores']['scores'][0] & {
  balloon: BalloonInstance;
};

const balloons = Object.values(Balloons).sort(
  (a, b) => a.spawn_chance + b.spawn_chance
);

const Balloon = (props: { className?: ClassValue } & Balloon) => {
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
        ...balloons.map((balloon) => {
          const score = res.scores.find(
            (score) =>
              score.name.toLocaleLowerCase() ===
              new balloon().name.toLowerCase()
          );
          return {
            name: score?.name as BalloonName,
            count: score?.count || 0,
            balloon: new balloon(),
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
