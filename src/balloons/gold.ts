import Default, { BalloonOptions } from './default';

export default class Gold extends Default {
  public static readonly spawn_chance: number = 0.05;
  public static readonly value: number = 1;
  public static readonly description: string =
    'A rare, oversized balloon that stands out from the crowd.';
  // @ts-ignore
  public get name(): 'gold' {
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
