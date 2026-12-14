import fetchMock from 'jest-fetch-mock';
import { animateBalloonPop } from '@/pop-animation';

fetchMock.enableMocks();

const mockRect = { left: 100, top: 100, width: 50, height: 60 };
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
      _keyframes: Array<{ transform: string }>,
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

describe('animateBalloonPop', () => {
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

  test('creates six semi-transparent fragments from the balloon image', () => {
    const { animate, animations } = mockAnimate();

    const image = createImage();
    animateBalloonPop(image);

    expect(animate.mock.calls).toHaveLength(6);
    const fragments = document.querySelectorAll('.balloon-pop-fragment');
    expect(fragments).toHaveLength(6);
    fragments.forEach((fragment) => {
      const element = fragment as HTMLElement;
      expect(fragment.getAttribute('aria-hidden')).toBe('true');
      expect(element.style.position).toBe('fixed');
      expect(element.style.pointerEvents).toBe('none');
      expect(element.style.clipPath).toContain('path');
      expect(fragment.firstChild).toBeInstanceOf(HTMLImageElement);
      expect(fragment.parentElement).toBe(document.body);
    });

    animations.forEach((animation) => animation.onfinish!());
    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(0);
  });

  test('positions fragments at the balloon image location', () => {
    mockAnimate();
    const image = createImage();

    animateBalloonPop(image);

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

    animateBalloonPop(image);

    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(6);
  });

  test('works when a click event is provided', () => {
    mockAnimate();
    const image = createImage();

    animateBalloonPop(
      image,
      new MouseEvent('click', { clientX: 125, clientY: 130 })
    );

    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(6);
  });

  test('keeps six balanced fragments for clicks near the balloon edge', () => {
    mockAnimate();
    const image = createImage();

    animateBalloonPop(
      image,
      new MouseEvent('click', { clientX: 5, clientY: 5 })
    );

    expect(document.querySelectorAll('.balloon-pop-fragment')).toHaveLength(6);
  });

  test('gives each fragment a distinct wedge clip-path rather than a whole-balloon clip', () => {
    mockAnimate();
    const image = createImage();

    animateBalloonPop(image);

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

  test('squashes each fragment independently during the burst', () => {
    const { animate } = mockAnimate();
    const image = createImage();

    animateBalloonPop(image);

    const scales = animate.mock.calls.map(
      ([keyframes]) => keyframes[1].transform.match(/scale\(([^)]+)\)/)![1]
    );
    scales.forEach((scale) => {
      const [x, y] = scale.split(',').map(Number);
      expect(x).not.toBe(y);
    });
    expect(new Set(scales).size).toBeGreaterThan(1);
  });

  test('does nothing when the image has no size', () => {
    const appendChild = jest.spyOn(document.body, 'appendChild');
    const image = document.createElement('img');
    jest
      .spyOn(image, 'getBoundingClientRect')
      .mockReturnValue({ ...mockRect, width: 0, height: 0 } as DOMRect);

    animateBalloonPop(image);
    expect(appendChild).not.toHaveBeenCalled();
  });
});
