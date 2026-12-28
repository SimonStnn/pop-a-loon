export type Point = { x: number; y: number };

/**
 * The artwork of a balloon, in fractions of its (square) image.
 */
export type BalloonShape = {
  /** The center of the round part. */
  center: Point;
  /** The horizontal and vertical radius of the round part. */
  radius: Point;
  /** The center of the knot and string, if the balloon has them. */
  string?: Point;
};

export const BALLOON_SHAPE: BalloonShape = {
  center: { x: 0.5, y: 0.36 },
  radius: { x: 0.23, y: 0.27 },
  string: { x: 0.5, y: 0.75 },
};

export const BUBBLE_SHAPE: BalloonShape = {
  center: { x: 0.5, y: 0.5 },
  radius: { x: 0.44, y: 0.44 },
};

/**
 * The base of every pop animation.
 *
 * It measures the balloon on creation, so create it before the balloon is
 * removed. The animations are built from clipped copies of the balloon image,
 * which makes them work for every balloon without extra assets.
 *
 * Only animate `transform` and `opacity`, and calculate the keyframes up front,
 * so no JavaScript runs while the animation plays.
 */
export default abstract class PopAnimation {
  protected readonly rect: DOMRect;
  /** The size of the image, without the extra space its tilt takes up. */
  protected readonly size: number;
  /** The rotation of the balloon in radians, caused by its wave animation. */
  protected readonly tilt: number;
  protected readonly opacity: number;
  protected readonly filter: string;

  constructor(
    protected readonly image: HTMLElement,
    protected readonly event?: MouseEvent,
    protected readonly shape: BalloonShape = BALLOON_SHAPE
  ) {
    const style = getComputedStyle(image);
    const balloon = image.closest('.balloon');
    const balloonStyle = balloon ? getComputedStyle(balloon) : style;
    const wave = image.parentElement && getComputedStyle(image.parentElement);
    const matrix = wave?.transform?.match(/^matrix\(([^,]+),([^,]+),/);

    this.rect = image.getBoundingClientRect();
    this.size = image.offsetWidth || this.rect.width;
    this.tilt = matrix ? Math.atan2(Number(matrix[2]), Number(matrix[1])) : 0;
    this.opacity =
      Number(style.opacity || 1) * Number(balloonStyle.opacity || 1);
    this.filter = balloonStyle.filter;
  }

  /** Create the pieces and start animating them. */
  protected abstract animate(): void;

  public play(): void {
    // The image has no size when it isn't loaded yet
    if (!this.rect.width || !this.rect.height) return;
    this.animate();
  }

  /**
   * Put an element exactly over the balloon image.
   *
   * @param pivot The point the element rotates and scales around.
   */
  protected addElement<T extends HTMLElement>(element: T, pivot: Point): T {
    element.className = 'balloon-pop-fragment';
    element.setAttribute('aria-hidden', 'true');
    element.style.cssText = `
      position: fixed;
      left: ${this.rect.left + (this.rect.width - this.size) / 2}px;
      top: ${this.rect.top + (this.rect.height - this.size) / 2}px;
      width: ${this.size}px;
      height: ${this.size}px;
      margin: 0;
      z-index: 10000;
      pointer-events: none;
      transform-origin: ${pivot.x * 100}% ${pivot.y * 100}%;
      will-change: transform, opacity;
    `;
    document.body.appendChild(element);
    return element;
  }

  /** Add a copy of the balloon image, optionally clipped to a part of it. */
  protected addPiece(pivot: Point, clipPath = 'none'): HTMLElement {
    // Deep, because in Safari the image is a wrapper around an inlined SVG.
    const piece = this.image.cloneNode(true) as HTMLElement;
    if (piece instanceof HTMLImageElement) {
      piece.alt = '';
      piece.decoding = 'sync';
    }
    this.addElement(piece, pivot);
    piece.style.display = 'block';
    piece.style.maxWidth = 'none';
    piece.style.objectFit = 'contain';
    piece.style.filter = this.filter;
    piece.style.clipPath = clipPath;
    return piece;
  }

  /** Play the keyframes on an element and remove it afterwards. */
  protected run(
    element: HTMLElement,
    keyframes: Keyframe[],
    duration: number
  ): void {
    const animation = element.animate(keyframes, {
      duration,
      fill: 'forwards',
    });
    animation.onfinish = () => element.remove();
  }

  /**
   * The distance in pixels a piece has to move to line up with the tilted
   * balloon. Pieces rotate around their pivot, the balloon around its center.
   */
  protected getTiltOffset(pivot: Point): Point {
    const x = (pivot.x - 0.5) * this.size;
    const y = (pivot.y - 0.5) * this.size;
    const cos = Math.cos(this.tilt);
    const sin = Math.sin(this.tilt);
    return { x: x * cos - y * sin - x, y: x * sin + y * cos - y };
  }
}

/**
 * Create keyframes from a function of the progress (0 to 1).
 *
 * @param ease Above 1 samples the start more often, where a pop moves fastest.
 */
export function sample(
  count: number,
  keyframe: (progress: number) => Keyframe,
  ease = 1
): Keyframe[] {
  return Array.from({ length: count + 1 }, (_, index) => {
    const offset = (index / count) ** ease;
    return { offset, ...keyframe(offset) };
  });
}

/** Stay visible and fade out during the last part of the animation. */
export function fadeOut(progress: number, part: number): number {
  return Math.min(1, (1 - progress) / part);
}
