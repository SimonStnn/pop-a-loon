import browser from 'webextension-polyfill';
import { BalloonName } from './const';
import {
  getBalloonContainer,
  importStylesheet,
  joinPaths,
  sendMessage,
  withTimeout,
} from '@/utils';

/**
 * The location of the balloon resources. (`resources/balloons/`)
 */
export const balloonResourceLocation = browser.runtime.getURL(
  joinPaths('resources', 'balloons')
);

/** How long the assets may take to load before the balloon is given up. */
export const ASSETS_TIMEOUT_MS = 5000;

type StyleSheetProps = {
  id?: string;
  name?: string;
};

export type PopOptions = {
  increaseCount?: boolean;
};

export type Season = {
  start: { month: number; day: number };
  end: { month: number; day: number };
  timeZone?: string;
};

export const basePopOptions: PopOptions = {
  increaseCount: true,
};

export default abstract class Balloon {
  public static readonly season: Season | undefined = undefined;
  public abstract readonly name: BalloonName;

  /**
   * Build a balloon element.
   *
   * This function creates a new balloon element and adds it to the balloon container.
   *
   * @param element The element to add to the balloon.
   * @param props The properties for the balloon element.
   * @returns The balloon element.
   */
  public abstract build(): void;

  public readonly element: HTMLDivElement = document.createElement('div');
  private stylesheet: HTMLStyleElement | null = null;
  private readonly assets: Promise<unknown>[] = [];
  private removed = false;

  /**
   * Get the stylesheet element for the balloon.
   *
   * Null if the stylesheet has not been imported yet.
   */
  public get stylesheetElement(): HTMLStyleElement | null {
    return this.stylesheet;
  }

  public get resourceLocation(): string {
    return joinPaths(balloonResourceLocation, this.name);
  }

  constructor() {
    // Add an event listener to the balloon
    this.element.addEventListener('click', this.pop.bind(this));
  }

  /**
   * Hold the balloon back until this asset is loaded. Call it in `build()`.
   *
   * The balloon is not shown at all when the asset fails to load.
   */
  protected waitFor(asset: Promise<unknown>): void {
    // `rise` handles the error, but it may only get to it later
    asset.catch(() => {});
    this.assets.push(asset);
  }

  /** Import a stylesheet. The balloon doesn't rise before it is loaded. */
  protected async importStylesheet(name?: string): Promise<void>;
  protected async importStylesheet({
    id,
    name,
  }: StyleSheetProps): Promise<void>;
  protected async importStylesheet(
    args?: string | StyleSheetProps
  ): Promise<void> {
    const { id, name } =
      typeof args === 'string' ? { id: undefined, name: args } : (args ?? {});
    const stylesheet = importStylesheet(
      `${id ?? this.name}-styles`,
      joinPaths(this.resourceLocation, name ?? 'styles.css')
    );
    this.waitFor(stylesheet);
    this.stylesheet = await stylesheet;
  }

  /**
   * @returns Whether the balloon is rising.
   */
  public isRising(): boolean {
    return this.element.style.animationName === 'pop-a-loon-rise';
  }

  public isRemoved(): boolean {
    return !getBalloonContainer().contains(this.element);
  }

  /**
   * Make the balloon rise.
   *
   * This will create a new balloon element and add it to the balloon container
   * once everything it needs is loaded. Without its styles it would show up in
   * the corner of the page first.
   *
   * Rejects when the balloon could not be loaded.
   */
  public async rise(): Promise<void> {
    // Import base styles
    this.waitFor(
      importStylesheet(
        'balloon-styles',
        browser.runtime.getURL(
          joinPaths('resources', 'balloons', 'base-styles.css')
        )
      )
    );

    // Build the balloon element
    this.build();

    try {
      await withTimeout(Promise.all(this.assets), ASSETS_TIMEOUT_MS);
    } catch (error) {
      this.remove();
      throw error;
    }
    if (this.removed) return;

    // Add the balloon to the container
    getBalloonContainer().appendChild(this.element);
  }

  /**
   * Remove the balloon.
   */
  public remove(): void {
    this.removed = true;
    this.element.remove();
    this.element.style.animationName = 'none';
  }

  /**
   * Pop the balloon.
   *
   * This will be called after the balloon is removed and the pop sound is played.
   *
   * @param event The mouse event that triggered the pop.
   */
  public pop(event?: MouseEvent, options?: PopOptions): void | Promise<void> {
    options = { ...basePopOptions, ...options };
    // Remove the balloon
    this.remove();

    if (options?.increaseCount) {
      // Send message with the new count
      sendMessage({
        action: 'incrementCount',
        type: this.name,
        spawnToken: this.spawnToken,
      });
    }
  }

  /**
   * The spawn token for this balloon instance.
   * Set by the background script when the balloon is spawned.
   */
  public spawnToken?: string;
}
