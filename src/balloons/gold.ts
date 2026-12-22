import Default, { BalloonOptions } from './default';
import type { BalloonName } from '@/const';

export default class Gold extends Default {
  public static readonly spawn_chance: number = 0.05;
  public get name(): BalloonName {
    return 'gold';
  }

  public get options(): BalloonOptions {
    return {
      ...super.options,
      imageUrl: '/balloon.svg',
      riseDuration: [15000, 20000],
      swingDuration: [3, 4],
      size: [100, 125],
    };
  }
}
