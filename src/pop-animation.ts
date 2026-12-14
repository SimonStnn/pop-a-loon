import { random } from '@/utils';

const FRAGMENT_COUNT = 6;
const FULL_TURN = Math.PI * 2;
// Keeps the tear origin inside the central part of the balloon, so edge clicks
// do not leave oversized fragments.
const CLICK_INFLUENCE = 0.3;

export function animateBalloonPop(
  image: HTMLImageElement,
  event?: MouseEvent
): void {
  const rect = image.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const clickX = event ? ((event.clientX - rect.left) / rect.width) * 100 : 50;
  const clickY = event ? ((event.clientY - rect.top) / rect.height) * 100 : 50;

  // Soften the tear origin toward the center so edge clicks do not leave
  // oversized fragments. Coordinates are in pixels relative to the image.
  const burst = {
    x: (rect.width * (50 + (clickX - 50) * CLICK_INFLUENCE)) / 100,
    y: (rect.height * (50 + (clickY - 50) * CLICK_INFLUENCE)) / 100,
  };

  const imageStyle = getComputedStyle(image);
  const balloon = image.closest('.balloon');
  const balloonStyle = balloon ? getComputedStyle(balloon) : imageStyle;
  const opacity =
    Number(imageStyle.opacity || 1) * Number(balloonStyle.opacity || 1);
  const startAngle = random(0, FULL_TURN);

  const angles = Array.from(
    { length: FRAGMENT_COUNT },
    (_, index) =>
      startAngle + (index / FRAGMENT_COUNT) * FULL_TURN + random(-0.06, 0.06)
  );

  // Outer points extend slightly beyond the element so each wedge covers a
  // good portion of the balloon without the path ballooning out of control.
  const distanceX = rect.width * 0.9;
  const distanceY = rect.height * 0.9;
  const points = angles.map((angle) => ({
    x: burst.x + Math.cos(angle) * distanceX,
    y: burst.y + Math.sin(angle) * distanceY,
  }));

  const averageWedgeSize = FULL_TURN / FRAGMENT_COUNT;

  for (let index = 0; index < FRAGMENT_COUNT; index += 1) {
    const fragment = document.createElement('div');
    const clone = image.cloneNode() as HTMLImageElement;
    const next = (index + 1) % FRAGMENT_COUNT;
    const nextAngle = next === 0 ? angles[0] + FULL_TURN : angles[next];
    const midAngle = (angles[index] + nextAngle) / 2;
    const wedgeSize = nextAngle - angles[index];

    // Heavier pieces travel less and spin slower; lighter pieces burst farther.
    const sizeFactor = 2 - wedgeSize / averageWedgeSize;
    const clampedFactor = Math.min(1.4, Math.max(0.6, sizeFactor));
    const distance = rect.width * 0.95 * clampedFactor;
    const rotation = random(100, 260) * clampedFactor * random([-1, 1]);
    const scale = random(0.45, 0.7);
    const squash = random(0.65, 0.85);
    const stretch = random(1.1, 1.25);
    const squashAlongX = random([true, false]);
    const scaleX = squashAlongX ? stretch : squash;
    const scaleY = squashAlongX ? squash : stretch;
    const x = Math.cos(midAngle) * distance;
    const y = Math.sin(midAngle) * distance;

    fragment.className = 'balloon-pop-fragment';
    fragment.setAttribute('aria-hidden', 'true');
    fragment.style.cssText = `
      position: fixed;
      left: ${rect.left}px;
      top: ${rect.top}px;
      width: ${rect.width}px;
      height: ${rect.height}px;
      z-index: 10000;
      pointer-events: none;
      opacity: ${opacity};
      filter: ${balloonStyle.filter};
      clip-path: path('${curvedPath(
        burst,
        points[index],
        points[next],
        rect.width,
        rect.height
      )}');
      transform-origin: ${(burst.x / rect.width) * 100}% ${
        (burst.y / rect.height) * 100
      }%;
      will-change: transform, opacity;
    `;
    clone.style.cssText =
      'display: block; width: 100%; height: 100%; object-fit: contain; animation: none;';
    fragment.appendChild(clone);
    document.body.appendChild(fragment);

    const animation = fragment.animate(
      [
        {
          transform: 'translate(0, 0) rotate(0deg) scale(1)',
          opacity,
        },
        {
          offset: 0.35,
          transform: `translate(${x * 0.55}px, ${y * 0.4}px) rotate(${rotation * 0.3}deg) scale(${scaleX}, ${scaleY})`,
          opacity,
        },
        {
          transform: `translate(${x}px, ${y + rect.height * 0.8}px) rotate(${rotation}deg) scale(${scale})`,
          opacity: 0,
        },
      ],
      {
        duration: random(500, 750),
        easing: 'cubic-bezier(0.16, 0.7, 0.35, 1)',
        fill: 'forwards',
      }
    );
    animation.onfinish = () => fragment.remove();
  }
}

/**
 * Build a curved clip-path for one rubbery fragment.
 *
 * The fragment is a triangle of burst point A and outer points B and C. Each
 * edge is a cubic Bézier whose control points bulge outward from the fragment
 * centroid, so tears look like stretched rubber instead of straight cuts.
 * All coordinates are in pixels relative to the fragment element.
 */
function curvedPath(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
  width: number,
  height: number
): string {
  const cx = (a.x + b.x + c.x) / 3;
  const cy = (a.y + b.y + c.y) / 3;

  const cpAB = bulge(a, b, cx, cy, width, height, 0.1);
  const cpBC = bulge(b, c, cx, cy, width, height, 0.22);
  const cpCA = bulge(c, a, cx, cy, width, height, 0.1);

  return `M ${a.x} ${a.y} C ${cpAB[0]} ${cpAB[1]}, ${cpAB[2]} ${cpAB[3]}, ${b.x} ${b.y} C ${cpBC[0]} ${cpBC[1]}, ${cpBC[2]} ${cpBC[3]}, ${c.x} ${c.y} C ${cpCA[0]} ${cpCA[1]}, ${cpCA[2]} ${cpCA[3]}, ${a.x} ${a.y} Z`;
}

function bulge(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  cx: number,
  cy: number,
  width: number,
  height: number,
  factor: number
): [number, number, number, number] {
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  let dx = mx - cx;
  let dy = my - cy;
  const len = Math.hypot(dx, dy) || 1;
  dx = (dx / len) * width * factor;
  dy = (dy / len) * height * factor;
  return [mx + dx, my + dy, mx + dx, my + dy];
}
