import { ClassValue } from 'clsx';
import { Play } from 'lucide-react';
import React, { useEffect, useState, useRef } from 'react';
import * as Balloons from '@/balloons';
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
  (a, b) => a.spawn_chance + b.spawn_chance
);

function removeAnimations(element: HTMLElement, _depth: number = 0) {
  // Remove animation properties from the element
  element.style.setProperty('animation', 'none');
  element.style.setProperty('transition', 'none');

  if (_depth === 0) {
    // If this is the root element, remove all animations
    const styleTag = document.createElement('style');
    styleTag.setAttribute('data-remove-animations', 'true');
    styleTag.textContent = `
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
        transform: none !important;
      }
    `;
    element.appendChild(styleTag);
  }

  // Recursively remove animations from all child elements
  Array.from(element.children).forEach((child) => {
    removeAnimations(child as HTMLElement, _depth + 1);
  });
}

function removeEventListeners(element: HTMLElement) {
  // Clone the element to remove all event listeners
  const clonedElement = element.cloneNode(true) as HTMLElement;

  // Replace the original element with the cloned one
  element.replaceWith(clonedElement);

  // Recursively remove event listeners from all child elements
  Array.from(clonedElement.children).forEach((child) => {
    removeEventListeners(child as HTMLElement);
  });

  return clonedElement;
}

const Balloon = (props: { className?: ClassValue } & Balloon) => {
  const balloonRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    props.balloon.build();
    props.balloon.element.className = '';

    // Clean up the balloon element by removing event listeners and animations
    const cleanedElement = removeEventListeners(props.balloon.element);
    removeAnimations(cleanedElement);
    cleanedElement.style.width = '';
    cleanedElement.style.height = cleanedElement.style.width;
    // Add the cleaned element
    balloonRef.current?.appendChild(cleanedElement);

    // Get the balloon stylesheet and append it to the balloon element
    // This is in a setTimeout to ensure the element is fully rendered
    // as the stylesheet might not be ready immediately
    // Importing is async, building is sync
    setTimeout(() => {
      const stylesheet = props.balloon.stylesheetElement;
      if (stylesheet) {
        cleanedElement.parentElement?.appendChild(stylesheet);
      }
    }, 250);
  }, []);

  return (
    <div
      className={cn('flex flex-col-reverse items-center py-4', props.className)}
    >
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
      <div
        ref={balloonRef}
        className={cn(
          'relative size-16 select-none',
          props.count === 0 ? 'opacity-75 brightness-0' : ''
        )}
        onDragStart={(e) => {
          if ((e.target as HTMLElement).tagName === 'IMG') {
            e.preventDefault();
          }
        }}
      />
    </div>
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
