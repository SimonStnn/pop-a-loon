import PopAnimation, { fadeOut, sample } from './pop-animation';
import { random } from '@/utils';

const STEPS = 36;

/**
 * The air escapes and the balloon whizzes off until it is empty.
 */
export default class FlyAway extends PopAnimation {
  protected animate(): void {
    const pivot = { x: 0.5, y: 0.45 };
    const side = random([-1, 1]);
    const phase = random(0, 0.6);
    const position = this.getTiltOffset(pivot);

    this.run(
      this.addPiece(pivot),
      sample(STEPS, (progress) => {
        // One big loop, with wobbles on top of it
        const loop = 7.2 * Math.max(0, progress - 0.08);
        const wobble =
          1.1 * Math.sin(progress * 19 + phase) * Math.min(1, progress * 5);
        const heading = this.tilt + side * (loop + wobble);
        const speed =
          this.size * 5.2 * Math.min(1, progress * 7) * (1 - progress * 0.45);
        // The balloon always flies in the direction its top points to
        position.x += (Math.sin(heading) * speed) / STEPS;
        position.y -= (Math.cos(heading) * speed) / STEPS;

        const air = 1 - progress;
        const flutter = 1 + 0.08 * Math.sin(progress * 60);
        const scaleX = (0.22 + 0.78 * air ** 1.3) * flutter;
        const scaleY = (0.34 + 0.66 * air) / flutter;
        return {
          transform:
            `translate(${position.x.toFixed(2)}px, ${position.y.toFixed(2)}px) ` +
            `rotate(${heading.toFixed(3)}rad) ` +
            `scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
          opacity: this.opacity * fadeOut(progress, 0.15),
        };
      }),
      950
    );
  }
}
