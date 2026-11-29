import Default, { BalloonOptions } from './default';

export default class Fast extends Default {
  public static readonly spawn_chance: number = 0.1;
  public static readonly value: number = 1;
  public static readonly description: string =
    'A speedy balloon that rises much faster than the others.';
  // @ts-ignore
  public get name(): 'fast' {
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
