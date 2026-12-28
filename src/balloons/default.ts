import Balloon, {
  ASSETS_TIMEOUT_MS,
  balloonResourceLocation,
  PopOptions as BasePopOptions,
  basePopOptions as baseBalloonPopOptions,
} from '@/balloon';
import { BalloonName } from '@/const';
import storage from '@/managers/storage';
import { FlyAway, PopAnimation, RubberTear } from '@/pop-animations';
import PopSound from '@/pop-sound';
import {
  joinPaths,
  loadImage,
  random,
  randomInRange,
  withTimeout,
} from '@/utils';

/** A balloon without sound is better than none, so don't wait for it longer. */
const SOUND_TIMEOUT_MS = 1500;

export type BuildProps = {
  size: number;
  positionX: number;
  riseDuration: number;
  waveDuration: number;
  onAnimationend: () => void;
};

/**
 * The options for the balloon.
 */
export type BalloonOptions = {
  /**
   * The name of the balloon. It should be the same as the name of the class in lower case.
   *
   * This is used to determine the folder name for the balloon resources.
   */
  dir_name: BalloonName;
  /**
   * The URL of the image to display on the balloon.
   * If not provided, the default image will be used.
   */
  imageUrl: string;
  /**
   * The URL of the sound to play when the balloon is popped.
   * If not provided, the default sound will be used.
   */
  popSoundUrl: string;
  /**
   * The size of the balloon.
   *
   * The first value is the minimum size and the second value is the maximum size.
   */
  size: number | [number, number];
  /**
   * The duration thresholds for the rise animation.
   *
   * The first value is the minimum duration and the second value is the maximum duration.
   */
  riseDuration: number | [number, number];
  /**
   * The duration thresholds for the swing animation.
   *
   * The first value is the minimum duration and the second value is the maximum duration.
   */
  swingDuration: number | [number, number];
  /**
   * The amount of pixels the balloon should wave back and forth.
   *
   * First `waveDegrees` to the right, return back to the center, then `waveDegrees` to the left.
   */
  swingOffset: number;
  /**
   * The degrees the balloon will tilt when back ant forth.
   */
  waveDegrees: number;
};

export type PopOptions = BasePopOptions & {
  playSound?: boolean;
};

export const basePopOptions: PopOptions = {
  ...baseBalloonPopOptions,
  playSound: true,
};

export default class Default extends Balloon {
  public static readonly spawn_chance: number = 0.65;

  public get name(): BalloonName {
    return 'default';
  }

  public get options(): BalloonOptions {
    return {
      dir_name: this.name,
      imageUrl: this.originalPath('/balloon.svg'),
      popSoundUrl: this.originalPath('/pop.mp3'),
      size: [50, 75],
      riseDuration: [10000, 15000],
      swingDuration: [2, 4],
      swingOffset: 15,
      waveDegrees: 8,
    };
  }

  /**
   * The chance (0 to 1) that the balloon flies away instead of tearing.
   */
  protected readonly flyAwayChance: number = 0.05;

  /**
   * The image element for the balloon image.
   */
  public readonly balloonImage: HTMLImageElement =
    document.createElement('img');

  /**
   * The sound element for the pop sound.
   */
  public readonly popSound: HTMLAudioElement = new Audio();

  private readonly popSoundPlayer = new PopSound(this.popSound);

  /**
   * The URL of the balloon image.
   */
  public get balloonImageUrl(): string {
    return joinPaths(
      balloonResourceLocation,
      this.options.dir_name,
      this.options.imageUrl
    );
  }

  /**
   * The URL of the pop sound.
   */
  public get popSoundUrl(): string {
    return joinPaths(
      balloonResourceLocation,
      this.options.dir_name,
      this.options.popSoundUrl
    );
  }

  public get size(): number {
    return this.element.clientWidth;
  }

  protected set size(size: number | [number, number]) {
    this.element.style.width = randomInRange(size) + 'px';
    this.element.style.height = this.element.style.width;
  }

  public get riseDuration(): number {
    return parseFloat(
      getComputedStyle(this.element).getPropertyValue('--rise-duration')
    );
  }

  public get swingDuration(): number {
    return parseFloat(
      getComputedStyle(this.element).getPropertyValue('--swing-duration')
    );
  }

  public get swingElement(): HTMLDivElement {
    const element = this.element.querySelector('[data-element="swing"]');
    if (!element) throw new Error('Balloon is not built yet');
    return element as HTMLDivElement;
  }

  public get waveElement(): HTMLDivElement {
    const element = this.element.querySelector('[data-element="wave"]');
    if (!element) throw new Error('Balloon is not built yet');
    return element as HTMLDivElement;
  }

  /**
   * Get the path for the resources of the default balloon.
   *
   * This should only be used in the balloon.options.
   *
   * @param path The path of the resource.
   * @returns The original path of the resource.
   */
  protected originalPath(name: string): string {
    return joinPaths('..', 'default', name);
  }

  protected swingDirection(direction: 'left' | 'right') {
    if (direction === 'left') {
      this.swingElement.style.animationDirection = 'alternate';
      this.waveElement.style.animationDirection = 'alternate';
    } else {
      this.swingElement.style.animationDirection = 'alternate-reverse';
      this.waveElement.style.animationDirection = 'alternate-reverse';
    }
  }

  public build() {
    this.importStylesheet({
      id: 'default',
      name: this.originalPath('default.css'),
    });

    const positionX = random(5, 95);
    const size = randomInRange(this.options.size);
    const riseDuration = randomInRange(this.options.riseDuration);
    const waveDuration = randomInRange(this.options.swingDuration);

    this.waitFor(loadImage(this.balloonImage, this.balloonImageUrl));
    this.waitFor(
      withTimeout(this.loadPopSound(), SOUND_TIMEOUT_MS).catch(() => {})
    );
    // The user may only interact with the page after the balloon has spawned
    const warmUp = () => this.popSoundPlayer.warmUp().catch(() => {});
    this.element.addEventListener('pointerenter', warmUp);
    this.element.addEventListener('pointerdown', warmUp);
    // In case the page removes the balloon itself
    setTimeout(
      () => this.popSoundPlayer.release(),
      riseDuration + ASSETS_TIMEOUT_MS
    );

    this.element.classList.add('balloon');
    // Set data attribute
    this.element.setAttribute('data-balloon', this.name);

    // Set css variables
    this.element.style.setProperty('--rise-from', `-${size}px`);
    this.element.style.setProperty(
      '--swing-offset',
      this.options.swingOffset + 'px'
    );
    this.element.style.setProperty(
      '--wave-deg',
      this.options.waveDegrees + 'deg'
    );

    // Set the balloon's width and height
    this.size = size;
    this.element.style.left = `calc(${positionX.toString() + 'vw'} - ${size / 2}px)`;
    this.element.style.animationDuration = riseDuration.toString() + 'ms';
    this.element.style.animationTimingFunction = 'linear';
    this.element.style.animationFillMode = 'forwards';
    this.element.style.animationName = 'pop-a-loon-rise';
    this.element.addEventListener('animationend', this.remove.bind(this));
    this.removeWhenOverdue(riseDuration);

    // Create a second div and apply the swing animation to it
    const swingElement = document.createElement('div');
    swingElement.setAttribute('data-element', 'swing');
    swingElement.style.animation = `pop-a-loon-swing ${waveDuration / 2}s infinite ease-in-out`;
    this.element.appendChild(swingElement);

    const waveElement = document.createElement('div');
    waveElement.setAttribute('data-element', 'wave');
    waveElement.style.animation = `pop-a-loon-wave ${waveDuration / 2}s infinite ease-in-out`;
    swingElement.appendChild(waveElement);
    // Start wave animation at -3/4 of the swing animation (makes sure the wave has started before the balloon comes on screen)
    waveElement.style.animationDelay = `-${(waveDuration * 3) / 4}s`;

    this.swingDirection(random('left', 'right'));

    waveElement.appendChild(this.balloonImage);
  }

  private async loadPopSound(): Promise<void> {
    const { popVolume } = await storage.sync.get('config');
    await this.popSoundPlayer.load(this.popSoundUrl, popVolume / 100);
  }

  /**
   * A hidden page does not animate, so a balloon spawned just before the page
   * was hidden would only start rising once the page is shown again, together
   * with any other one. Remove it instead if its rise should already be over.
   */
  private removeWhenOverdue(riseDuration: number): void {
    const startedAt = Date.now();
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (this.isRemoved()) {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      } else if (Date.now() - startedAt >= riseDuration) {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        this.remove();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    this.element.addEventListener('animationend', () =>
      document.removeEventListener('visibilitychange', onVisibilityChange)
    );
  }

  /**
   * Create the animation that plays when the balloon is popped.
   *
   * Override this to give a balloon its own pop animation.
   */
  protected createPopAnimation(event?: MouseEvent): PopAnimation {
    return random(1) < this.flyAwayChance
      ? new FlyAway(this.balloonImage, event)
      : new RubberTear(this.balloonImage, event);
  }

  public async pop(event: MouseEvent, options?: PopOptions) {
    options = { ...basePopOptions, ...options };
    // Play the sound first: removing the balloon closes the audio output
    if (options.playSound) this.popSoundPlayer.play();
    this.createPopAnimation(event).play();
    super.pop(event, options);
  }

  public remove(event?: Event): void {
    super.remove();
    this.popSoundPlayer.release();
  }
}
