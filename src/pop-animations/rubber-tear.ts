import PopAnimation, {
  BALLOON_SHAPE,
  fadeOut,
  sample,
  type Point,
} from './pop-animation';
import { random } from '@/utils';

const FULL_TURN = Math.PI * 2;
const SHRED_COUNT = 5;
/** How far the tear moves from the body center towards the click. */
const CLICK_INFLUENCE = 0.35;
/** Angle of the piece that keeps the knot and string in one part. */
const KNOT_ANGLE = 1;
/** Higher drag makes the pieces lose their burst speed sooner. */
const DRAG = 13;
/** How quickly the stretched rubber snaps back to its relaxed size. */
const RECOIL = 28;

/**
 * The balloon tears into rubber shreds that snap back, get flung outwards and
 * flutter down, while the knot and string drop.
 */
export default class RubberTear extends PopAnimation {
  private get stringCenter(): Point {
    return this.shape.string ?? BALLOON_SHAPE.string!;
  }

  protected animate(): void {
    const origin = this.getOrigin();
    const tears = this.getTearAngles(origin).map((angle) => ({
      angle,
      path: this.getTear(origin, angle),
    }));

    tears.forEach((tear, index) => {
      const next = tears[(index + 1) % tears.length];
      const nextAngle = next.angle + (next.angle < tear.angle ? FULL_TURN : 0);
      const angle = (tear.angle + nextAngle) / 2;
      const isKnot = index === 0;
      // Rubber snaps back towards the outside of the balloon, not to the tear
      const { center } = this.shape;
      const pivot = isKnot
        ? this.stringCenter
        : {
            x: center.x + Math.cos(angle) * 0.2,
            y: center.y + Math.sin(angle) * 0.2,
          };

      this.run(
        this.addPiece(pivot, this.getClipPath(tear.path, next.path)),
        this.getKeyframes(pivot, angle, isKnot),
        isKnot ? 650 : random(480, 680)
      );
    });
  }

  /** The tear starts near the click, but always well within the balloon. */
  private getOrigin(): Point {
    const { center } = this.shape;
    if (!this.event) return center;
    const clamp = (value: number, max: number) =>
      Math.min(max, Math.max(0, value));
    const { left, top, width, height } = this.rect;
    const x = clamp((this.event.clientX - left) / width, 1);
    const y = clamp((this.event.clientY - top) / height, 0.6);
    return {
      x: center.x + (x - center.x) * CLICK_INFLUENCE,
      y: center.y + (y - center.y) * CLICK_INFLUENCE,
    };
  }

  /** The first two angles enclose the knot, the others divide the rest. */
  private getTearAngles(origin: Point): number[] {
    const { x, y } = this.stringCenter;
    const start = Math.atan2(y - origin.y, x - origin.x) + KNOT_ANGLE / 2;
    const step = (FULL_TURN - KNOT_ANGLE) / SHRED_COUNT;
    return [
      start - KNOT_ANGLE,
      start,
      ...Array.from(
        { length: SHRED_COUNT - 1 },
        (_, index) => start + step * (index + 1 + random(-0.25, 0.25))
      ),
    ];
  }

  /**
   * A wavy tear from the origin to outside the image. Neighbouring pieces share
   * the same tear, so together they form the intact balloon.
   */
  private getTear(origin: Point, angle: number): Point[] {
    const bend = random(0.05, 0.09) * random([-1, 1]);
    const at = (distance: number, offset = 0): Point => ({
      x: origin.x + Math.cos(angle) * distance - Math.sin(angle) * offset,
      y: origin.y + Math.sin(angle) * distance + Math.cos(angle) * offset,
    });
    return [at(0), at(0.12, bend), at(0.22, -bend), at(0.34), at(2)];
  }

  private getClipPath(from: Point[], to: Point[]): string {
    const p = ({ x, y }: Point) =>
      `${(x * this.size).toFixed(1)} ${(y * this.size).toFixed(1)}`;
    const [origin, a1, a2, a3, a4] = from;
    const [, b1, b2, b3, b4] = to;
    return `path('M ${p(origin)} C ${p(a1)} ${p(a2)} ${p(a3)} L ${p(a4)} L ${p(b4)} L ${p(b3)} C ${p(b2)} ${p(b1)} ${p(origin)} Z')`;
  }

  private getKeyframes(
    pivot: Point,
    angle: number,
    isKnot: boolean
  ): Keyframe[] {
    const start = this.getTiltOffset(pivot);
    const direction = angle + this.tilt;
    const distance = this.size * (isKnot ? 0.1 : random(0.45, 1.05));
    const fallSpeed = this.size * (isKnot ? 4.2 : random(1.6, 2.6));
    const drag = isKnot ? DRAG / 3 : DRAG;
    const spin = isKnot
      ? random(-0.5, 0.5)
      : random(0.8, 2.2) * random([-1, 1]);
    const shrinkLength = isKnot ? 0.3 : random(0.3, 0.5);
    const shrinkWidth = isKnot ? 0.15 : random(0.05, 0.2);

    return sample(
      12,
      (progress) => {
        const time = progress * 0.6;
        const burst = 1 - Math.exp(-drag * time);
        const recoil = 1 - Math.exp(-RECOIL * time);
        const x = start.x + Math.cos(direction) * distance * burst;
        const y =
          start.y +
          Math.sin(direction) * distance * burst +
          fallSpeed * (time - burst / drag);
        const rotation = this.tilt + spin * (burst * 0.6 + progress * 0.4);

        return {
          // The two rotations align the recoil with the direction of the tear
          transform:
            `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ` +
            `rotate(${(rotation + angle).toFixed(3)}rad) ` +
            `scale(${(1 - shrinkLength * recoil).toFixed(3)}, ${(1 - shrinkWidth * recoil).toFixed(3)}) ` +
            `rotate(${(-angle).toFixed(3)}rad)`,
          opacity: this.opacity * fadeOut(progress, 0.4),
        };
      },
      2
    );
  }
}
