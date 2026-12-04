import { format } from 'date-fns';
import type { Season } from '@/balloon';
import type { BalloonMetadata, BalloonName } from '@/const';

/** The static metadata every balloon class provides as a local fallback. */
export type BalloonClassLike = {
  value?: number;
  season?: Season;
};

/** Format an inclusive month/day season for display, without a year. */
export function formatSeason(season: Season): string {
  const label = (date: { month: number; day: number }) =>
    format(new Date(2000, date.month - 1, date.day), 'MMM d');

  const range = `${label(season.start)} – ${label(season.end)}`;
  return season.timeZone ? `${range} (${season.timeZone})` : range;
}

/**
 * Build fallback metadata from a balloon's name and its class's static
 * properties. The name must be passed in from the instance getter or the route
 * param: `Function.name` is dropped/mangled by the production minifier, so it
 * can never be used to identify a balloon in shipped builds.
 */
export function metadataFromClass(
  balloonName: BalloonName,
  BalloonClass: BalloonClassLike
): BalloonMetadata {
  return {
    name: balloonName,
    value: BalloonClass.value ?? 1,
    ...(BalloonClass.season ? { season: BalloonClass.season } : {}),
  };
}

/**
 * Merge remote metadata over the local fallback.
 *
 * A missing remote entry means the backend doesn't know about the balloon, so
 * the local values are used. When an entry exists, its value and season are
 * authoritative. Descriptions come only from the remote.
 */
export function mergeMetadata(
  fallback: BalloonMetadata,
  remote?: BalloonMetadata
): BalloonMetadata {
  if (!remote) return fallback;

  return {
    name: fallback.name,
    // A malformed remote entry (e.g. value: undefined) must not blank the
    // reward display; the static class value is the safer fallback.
    value: remote.value ?? fallback.value,
    ...(remote.season ? { season: remote.season } : {}),
    ...(remote.description ? { description: remote.description } : {}),
  };
}
