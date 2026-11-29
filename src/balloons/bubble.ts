import Default, { BalloonOptions } from './default';

export default class Bubble extends Default {
  public static readonly spawn_chance: number = 0.1;
  public static readonly value: number = 1;
  public static readonly description: string =
    'A lightweight bubble with a gentle sway and its own pop sound.';
  // @ts-ignore
  public get name(): 'bubble' {
    return 'bubble';
  }

  public get options(): BalloonOptions {
    return {
      ...super.options,
      imageUrl: 'bubble.svg',
      popSoundUrl: 'pop.mp3',
      size: [40, 70],
      waveDegrees: 5,
      swingDuration: [1, 2],
    };
  }

  public build(): void {
    super.build();
    this.importStylesheet('bubble.css');
  }
}
