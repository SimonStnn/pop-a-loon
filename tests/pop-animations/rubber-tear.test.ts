import fetchMock from 'jest-fetch-mock';
import { BalloonContainerId } from '@/const';
import { RubberTear } from '@/pop-animations';

fetchMock.enableMocks();

const mockRect = { left: 100, top: 100, width: 50, height: 50 };
const mockComputedStyle = { opacity: '1', filter: 'none' };

function createImage() {
  const image = document.createElement('img');
  jest
    .spyOn(image, 'getBoundingClientRect')
    .mockReturnValue(mockRect as DOMRect);
  jest.spyOn(image, 'closest').mockReturnValue(null);
  jest
    .spyOn(window, 'getComputedStyle')
    .mockImplementation(() => mockComputedStyle as any);
  return image;
}

function mockAnimate() {
  const animations: Array<{ onfinish: (() => void) | null }> = [];
  const animate = jest.fn(
    (
      _keyframes: Array<{ transform: string; opacity: number }>,
      _options: KeyframeAnimationOptions
    ) => {
      const animation = { onfinish: null as (() => void) | null };
      animations.push(animation);
      return animation as unknown as Animation;
    }
  );
  Element.prototype.animate = animate as any;
  return { animate, animations };
}

describe('RubberTear', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document
      .querySelectorAll('.balloon-pop-fragment')
      .forEach((fragment) => fragment.remove());
    delete (Element.prototype as any).animate;
  });

  test('creates six fragments from the balloon image', () => {
    const { animate, animations } = mockAnimate();

    const image = createImage();
    new RubberTear(image).play();

    expect(animate.mock.calls).toHaveLength(6);
    const fragments = document.querySelectorAll('.balloon-pop-fragment');
    expect(fragments).toHaveLength(6);
    fragments.forEach((fragment) => {
      const element = fragment as HTMLElement;
      expect(fragment.getAttribute('aria-hidden')).toBe('true');
      expect(element.style.position).toBe('fixed');
      expect(element.style.pointerEvents).toBe('none');
      expect(element.style.clipPath).toContain('path');
      expect(fragment).toBeInstanceOf(HTMLImageElement);
      expect(fragment.parentElement?.id).toBe(BalloonContainerId);
    });

    animations.forEach((animation) => animation.onfinish!());
    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(0);
  });

  test('positions fragments at the balloon image location', () => {
    mockAnimate();
    const image = createImage();

    new RubberTear(image).play();

    document.querySelectorAll('.balloon-pop-fragment').forEach((fragment) => {
      const element = fragment as HTMLElement;
      expect(element.style.left).toBe(`${mockRect.left}px`);
      expect(element.style.top).toBe(`${mockRect.top}px`);
      expect(element.style.width).toBe(`${mockRect.width}px`);
      expect(element.style.height).toBe(`${mockRect.height}px`);
    });
  });

  test('works when no click event is provided', () => {
    mockAnimate();
    const image = createImage();

    new RubberTear(image).play();

    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(6);
  });

  test('works when a click event is provided', () => {
    mockAnimate();
    const image = createImage();

    new RubberTear(
      image,
      new MouseEvent('click', { clientX: 125, clientY: 130 })
    ).play();

    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(6);
  });

  test('keeps six balanced fragments for clicks near the balloon edge', () => {
    mockAnimate();
    const image = createImage();

    new RubberTear(
      image,
      new MouseEvent('click', { clientX: 5, clientY: 5 })
    ).play();

    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(6);
  });

  test('gives each fragment a distinct wedge clip-path rather than a whole-balloon clip', () => {
    mockAnimate();
    const image = createImage();

    new RubberTear(image).play();

    const paths = Array.from(
      document.querySelectorAll('.balloon-pop-fragment')
    ).map((fragment) => {
      const element = fragment as HTMLElement;
      return element.style.clipPath;
    });

    paths.forEach((path) => expect(path).toMatch(/^path\('M .+ Z'\)$/));
    const uniquePaths = new Set(paths);
    expect(uniquePaths.size).toBe(6);
  });

  test('starts as the intact, tilted balloon', () => {
    const { animate } = mockAnimate();
    const image = createImage();
    document.createElement('div').appendChild(image);
    const tilt = 0.1;
    const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
    jest.spyOn(window, 'getComputedStyle').mockImplementation(
      () =>
        ({
          ...mockComputedStyle,
          transform: `matrix(${cos}, ${sin}, ${-sin}, ${cos}, 0, 0)`,
        }) as any
    );

    new RubberTear(image).play();

    expect(animate.mock.calls).toHaveLength(6);
    animate.mock.calls.forEach(([keyframes]) => {
      const { transform } = keyframes[0];
      const [outer, inner] = Array.from(
        transform.matchAll(/rotate\(([^)]+)rad\)/g),
        (match) => Number(match[1])
      );
      expect(outer + inner).toBeCloseTo(tilt, 2);
      expect(transform).toContain('scale(1.000, 1.000)');
    });
  });

  test('snaps every fragment back, then lets it fall and fade out', () => {
    const { animate } = mockAnimate();
    const image = createImage();

    new RubberTear(image).play();

    const getY = ({ transform }: { transform: string }) =>
      Number(transform.match(/translate\([^,]+, ([^)]+)px\)/)![1]);
    expect(animate.mock.calls).toHaveLength(6);
    animate.mock.calls.forEach(([keyframes]) => {
      const last = keyframes[keyframes.length - 1];
      const scale = Number(last.transform.match(/scale\(([^,]+),/)![1]);
      expect(scale).toBeLessThan(1);
      expect(getY(last)).toBeGreaterThan(getY(keyframes[keyframes.length - 3]));
      expect(last.opacity).toBe(0);
    });
  });

  test('does nothing when the image has no size', () => {
    const appendChild = jest.spyOn(document.body, 'appendChild');
    const image = document.createElement('img');
    jest
      .spyOn(image, 'getBoundingClientRect')
      .mockReturnValue({ ...mockRect, width: 0, height: 0 } as DOMRect);

    new RubberTear(image).play();
    expect(appendChild).not.toHaveBeenCalled();
  });
});
