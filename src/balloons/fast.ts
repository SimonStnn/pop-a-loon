import Default, { BalloonOptions } from './default';
import type { BalloonName } from '@/const';

export default class Fast extends Default {
  public static readonly spawn_chance: number = 0.1;
  public get name(): BalloonName {
    return 'fast';
  }

  public get options(): BalloonOptions {
    return {
      ...super.options,
      imageUrl: 'balloon.svg',
      riseDuration: [4000, 6500],
      size: [65, 75],
    };
  }
}
