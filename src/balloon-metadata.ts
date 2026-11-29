import { format } from 'date-fns';
import type { Season } from '@/balloon';
import type { BalloonMetadata, BalloonName } from '@/const';

/** The static metadata every balloon class provides as a local fallback. */
export type BalloonClassLike = {
  name: string;
  value?: number;
  season?: Season;
  description?: string;
};

/** Format an inclusive month/day season for display, without a year. */
export function formatSeason(season: Season): string {
  const label = (date: { month: number; day: number }) =>
    format(new Date(2000, date.month - 1, date.day), 'MMM d');

  const range = `${label(season.start)} – ${label(season.end)}`;
  return season.timeZone ? `${range} (${season.timeZone})` : range;
}

/** Build fallback metadata from a balloon class's static properties. */
export function metadataFromClass(
  BalloonClass: BalloonClassLike
): BalloonMetadata {
  return {
    name: BalloonClass.name.toLowerCase() as BalloonName,
    value: BalloonClass.value ?? 1,
    ...(BalloonClass.season ? { season: BalloonClass.season } : {}),
    ...(BalloonClass.description
      ? { description: BalloonClass.description }
      : {}),
  };
}

/**
 * Merge remote metadata over the local fallback.
 *
 * A missing remote entry means the backend doesn't know about the balloon, so
 * the local values are used. When an entry exists, its value and season are
 * authoritative; descriptions still fall back because older databases may not
 * have been backfilled yet.
 */
export function mergeMetadata(
  fallback: BalloonMetadata,
  remote?: BalloonMetadata
): BalloonMetadata {
  if (!remote) return fallback;

  return {
    name: fallback.name,
    value: remote.value,
    ...(remote.season ? { season: remote.season } : {}),
    description: remote.description ?? fallback.description,
  };
}
