import {
  formatSeason,
  metadataFromClass,
  mergeMetadata,
} from '@/balloon-metadata';
import { BalloonMetadata } from '@/const';

describe('formatSeason', () => {
  test('formats an inclusive month/day range without a year', () => {
    expect(
      formatSeason({
        start: { month: 11, day: 15 },
        end: { month: 12, day: 30 },
      })
    ).toBe('Nov 15 – Dec 30');
  });

  test('includes the time zone when provided', () => {
    expect(
      formatSeason({
        start: { month: 12, day: 1 },
        end: { month: 12, day: 31 },
        timeZone: 'Europe/Brussels',
      })
    ).toBe('Dec 1 – Dec 31 (Europe/Brussels)');
  });
});

describe('metadataFromClass', () => {
  test('uses the lowercase class name and falls back to a value of 1', () => {
    expect(metadataFromClass({ name: 'Gold' })).toEqual({
      name: 'gold',
      value: 1,
    });
  });
});

describe('mergeMetadata', () => {
  const fallback: BalloonMetadata = {
    name: 'christmas',
    value: 1,
    season: {
      start: { month: 11, day: 15 },
      end: { month: 12, day: 30 },
    },
  };

  test('returns the fallback when there is no remote entry', () => {
    expect(mergeMetadata(fallback)).toEqual(fallback);
  });

  test('remote value, season and description win', () => {
    expect(
      mergeMetadata(fallback, {
        name: 'christmas',
        value: 5,
        season: {
          start: { month: 12, day: 1 },
          end: { month: 12, day: 31 },
        },
        description: 'Remote description',
      })
    ).toEqual({
      name: 'christmas',
      value: 5,
      season: {
        start: { month: 12, day: 1 },
        end: { month: 12, day: 31 },
      },
      description: 'Remote description',
    });
  });

  test('a remote entry without a season removes the local season', () => {
    expect(
      mergeMetadata(fallback, {
        name: 'christmas',
        value: 1,
      })
    ).toEqual({ name: 'christmas', value: 1 });
  });
});
