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
  SpawnFailureReason,
} from '@/const';
import remote from '@/remote';
import { cn, sendMessage } from '@/utils';

type Balloon = RemoteResponse['scores']['scores'][0] & {
  balloon: BalloonInstance;
};

// Most common first. Break ties by name, because the export order depends on
// how the bundle is built.
const balloons = Object.entries(Balloons)
  .sort(
    ([nameA, a], [nameB, b]) =>
      b.spawn_chance - a.spawn_chance || nameA.localeCompare(nameB)
  )
  .map(([, balloon]) => balloon);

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

const spawnErrors: Record<SpawnFailureReason, string> = {
  disabled: 'Not available in this build',
  in_flight: 'Still spawning another balloon',
  fetch_failed: 'No spawn token',
  skipped: 'Spawn skipped, see the background log',
  page_not_allowed: "Can't spawn on this page",
};

/** Development only: spawn this balloon in the current tab. */
const SpawnButton = (props: { balloonType: BalloonName }) => {
  const [isSpawning, setIsSpawning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 3000);
    return () => window.clearTimeout(timer);
  }, [error]);

  const spawn = async () => {
    setIsSpawning(true);
    setError(null);
    // sendMessage swallows errors and returns undefined in that case.
    const res = (await sendMessage({
      action: 'spawnBalloonNow',
      balloonType: props.balloonType,
    })) as SpawnBalloonNowResponse | undefined;
    if (!res) setError('Background script did not respond');
    else if (!res.ok) setError(spawnErrors[res.reason]);
    setIsSpawning(false);
  };

  return (
    <div className="absolute inset-x-1 top-1 z-10 flex items-start justify-end gap-1">
      {error && (
        <span role="alert" className="flex-1 pt-1 text-xs text-destructive">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={spawn}
        disabled={isSpawning}
        aria-label={`Spawn ${props.balloonType} balloon`}
        title="Spawn this balloon (dev only)"
        className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <Play className="size-3.5" />
      </button>
    </div>
  );
};

const Balloon = (props: { className?: ClassValue } & Balloon) => {
  const balloonRef = useRef<HTMLDivElement>(null);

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
      className={cn(
        'relative isolate flex flex-col-reverse items-center py-4',
        props.className
      )}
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
      {DEV_NOREMOTE && <SpawnButton balloonType={props.name} />}
      <div
        ref={balloonRef}
        className={cn(
          // Square images, like in the game, so a tall artwork (firework)
          // shrinks to fit the box instead of running into the label.
          'relative size-16 select-none [&_img]:aspect-square [&_img]:object-contain',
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
