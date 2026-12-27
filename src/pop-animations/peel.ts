import PopAnimation, { fadeOut, sample, type Point } from './pop-animation';
import { random } from '@/utils';

const DURATION = 720;
/** The knot, where both halves stay attached. */
const KNOT: Point = { x: 0.5, y: 0.64 };
/** Just below the knot, in percentages of the image. */
const BOTTOM = KNOT.y * 100 + 2;

/**
 * One rip from top to knot splits the balloon in two halves, that fold open and
 * fall down together with the string.
 */
export default class Peel extends PopAnimation {
  protected animate(): void {
    const holder = this.addElement(document.createElement('div'), KNOT);
    const tear = Array.from({ length: 7 }, (_, index) => {
      const x = 50 + random(1.5, 5) * (index % 2 ? 1 : -1);
      return `${x.toFixed(1)}% ${((index / 6) * BOTTOM).toFixed(1)}%`;
    });

    this.addHalf(holder, tear, -1);
    this.addHalf(holder, tear, 1);
    this.attach(holder, this.addPiece(KNOT, 'inset(62% 0 0 0)'));

    const start = this.getTiltOffset(KNOT);
    const spin = random(-0.35, 0.35);
    this.run(
      holder,
      sample(12, (progress) => {
        // Hang still while the halves fold open
        const fall = Math.max(0, progress - 0.12) ** 2 * 2 * this.size;
        return {
          transform:
            `translate(${start.x.toFixed(2)}px, ${(start.y + fall).toFixed(2)}px) ` +
            `rotate(${(this.tilt + spin * progress).toFixed(3)}rad)`,
          opacity: this.opacity * fadeOut(progress, 0.35),
        };
      }),
      DURATION
    );
  }

  private addHalf(holder: HTMLElement, tear: string[], side: -1 | 1): void {
    const x = side === -1 ? '-20%' : '120%';
    const outline = [...tear, `${x} ${BOTTOM}%`, `${x} -20%`];
    const half = this.addPiece(KNOT, `polygon(${outline.join(', ')})`);
    this.attach(holder, half);

    const fold = (degrees: number, scaleX: number, scaleY: number) =>
      `rotate(${(side * degrees).toFixed(1)}deg) scale(${scaleX}, ${scaleY})`;
    half.animate(
      [
        { transform: fold(0, 1, 1), easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
        { offset: 0.1, transform: fold(105, 0.6, 0.75), easing: 'ease-in-out' },
        { offset: 0.26, transform: fold(158, 0.5, 0.7), easing: 'ease-in-out' },
        {
          offset: 0.55,
          transform: fold(random(132, 145), 0.48, 0.72),
          easing: 'ease-in-out',
        },
        { transform: fold(152, 0.45, 0.72) },
      ],
      { duration: DURATION, fill: 'forwards' }
    );
  }

  /** Let a piece move, fade and get removed together with the holder. */
  private attach(holder: HTMLElement, piece: HTMLElement): void {
    piece.style.position = 'absolute';
    piece.style.left = '0';
    piece.style.top = '0';
    holder.appendChild(piece);
  }
}
