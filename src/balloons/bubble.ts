import Default, { BalloonOptions } from './default';
import { BUBBLE_SHAPE, Dots, PopAnimation } from '@/pop-animations';
import type { BalloonName } from '@/const';

export default class Bubble extends Default {
  public static readonly spawn_chance: number = 0.1;
  public get name(): BalloonName {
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

  protected createPopAnimation(event?: MouseEvent): PopAnimation {
    return new Dots(this.balloonImage, event, BUBBLE_SHAPE);
  }

  public build(): void {
    super.build();
    this.importStylesheet('bubble.css');
  }
}
