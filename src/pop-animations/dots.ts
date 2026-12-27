import PopAnimation, { fadeOut, sample, type Point } from './pop-animation';
import { random } from '@/utils';

const DOT_COUNT = 16;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
/** Higher drag makes the dots lose their burst speed sooner. */
const DRAG = 12;

/**
 * The balloon bursts into a splash of round drops.
 */
export default class Dots extends PopAnimation {
  protected animate(): void {
    const { center, radius, string } = this.shape;

    for (let index = 0; index < DOT_COUNT; index += 1) {
      // Sunflower spacing spreads the dots evenly over the balloon
      const distance = Math.sqrt((index + 0.5) / DOT_COUNT);
      const angle = index * GOLDEN_ANGLE;
      const pivot = {
        x: center.x + Math.cos(angle) * distance * radius.x * 0.9,
        y: center.y + Math.sin(angle) * distance * radius.y * 0.9,
      };
      const size = random(0.11, 0.24) * radius.x;
      const dot = this.addPiece(
        pivot,
        `circle(${size * 100}% at ${pivot.x * 100}% ${pivot.y * 100}%)`
      );
      // The dots are too small to show a shadow, so don't render sixteen
      dot.style.filter = 'none';
      this.run(
        dot,
        this.getKeyframes(pivot, angle, distance),
        random(420, 620)
      );
    }

    if (string) this.dropString(string);
  }

  private getKeyframes(
    pivot: Point,
    angle: number,
    distance: number
  ): Keyframe[] {
    const start = this.getTiltOffset(pivot);
    const direction = angle + this.tilt;
    const reach = this.size * (0.2 + distance * random(0.45, 0.95));
    const fallSpeed = this.size * random(1, 1.7);

    return sample(
      12,
      (progress) => {
        const time = progress * 0.6;
        const burst = 1 - Math.exp(-DRAG * time);
        const x = start.x + Math.cos(direction) * reach * burst;
        const y =
          start.y +
          Math.sin(direction) * reach * burst +
          fallSpeed * (time - burst / DRAG);
        // Start big enough to cover the balloon, then shrink to nothing
        const shrink = Math.max(0, progress - 0.5) / 0.5;
        const scale = (0.75 + 0.95 * Math.exp(-30 * time)) * (1 - shrink ** 2);

        return {
          transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(3)})`,
          opacity: this.opacity,
        };
      },
      2
    );
  }

  private dropString(pivot: Point): void {
    const start = this.getTiltOffset(pivot);
    const spin = random(-0.5, 0.5);
    this.run(
      this.addPiece(pivot, 'inset(62.5% 0 0 0)'),
      sample(8, (progress) => ({
        transform:
          `translate(${start.x.toFixed(2)}px, ${(start.y + progress ** 2 * 1.5 * this.size).toFixed(2)}px) ` +
          `rotate(${(this.tilt + spin * progress).toFixed(3)}rad)`,
        opacity: this.opacity * fadeOut(progress, 0.4),
      })),
      560
    );
  }
}
