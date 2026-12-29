import fetchMock from 'jest-fetch-mock';
import Balloon from '@/balloon';
import {
  Bubble,
  Christmas,
  Confetti,
  Default,
  Firework,
  Splitter,
} from '@/balloons';
import {
  BUBBLE_SHAPE,
  Dots,
  FlyAway,
  Peel,
  PopAnimation,
  RubberTear,
} from '@/pop-animations';
import { getBalloonContainer } from '@/utils';

fetchMock.enableMocks();

const getAnimation = (balloon: Balloon): PopAnimation =>
  (balloon as any).createPopAnimation();

describe('Pop animations', () => {
  let animations: Array<{ onfinish?: () => void }>;

  beforeEach(() => {
    fetchMock.resetMocks();
    animations = [];
    Element.prototype.animate = jest.fn(() => {
      const animation = {};
      animations.push(animation);
      return animation as Animation;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.body.innerHTML = '';
    delete (Element.prototype as any).animate;
  });

  const createImage = (size = 50) => {
    const image = document.createElement('img');
    jest.spyOn(image, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: size,
      height: size,
    } as DOMRect);
    return image;
  };

  describe.each([
    ['RubberTear', () => new RubberTear(createImage()), 6],
    ['Dots', () => new Dots(createImage()), 17],
    [
      'Dots without a string',
      () => new Dots(createImage(), undefined, BUBBLE_SHAPE),
      16,
    ],
    ['Peel', () => new Peel(createImage()), 1],
    ['FlyAway', () => new FlyAway(createImage()), 1],
  ])('%s', (_, create, elementCount) => {
    test('adds its pieces and removes them when finished', () => {
      create().play();

      expect(getBalloonContainer().children).toHaveLength(elementCount);
      Array.from(getBalloonContainer().children).forEach((element) => {
        expect(element.getAttribute('aria-hidden')).toBe('true');
        expect((element as HTMLElement).style.pointerEvents).toBe('none');
      });

      animations.forEach((animation) => animation.onfinish?.());
      expect(getBalloonContainer().children).toHaveLength(0);
    });

    test('only uses valid keyframes', () => {
      create().play();

      const calls = (Element.prototype.animate as jest.Mock).mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      calls.forEach(([keyframes]) =>
        expect(JSON.stringify(keyframes)).not.toMatch(/NaN|null|Infinity/)
      );
    });
  });

  test('does nothing when the image has no size', () => {
    new Dots(createImage(0)).play();

    expect(getBalloonContainer().children).toHaveLength(0);
  });

  describe('per balloon', () => {
    test('the default balloon tears and rarely flies away', () => {
      const balloon = new Default();

      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      expect(getAnimation(balloon)).toBeInstanceOf(RubberTear);
      jest.spyOn(Math, 'random').mockReturnValue(0);
      expect(getAnimation(balloon)).toBeInstanceOf(FlyAway);
    });

    test.each([
      ['confetti', () => new Confetti()],
      ['christmas', () => new Christmas()],
      ['firework', () => new Firework()],
    ])('the %s balloon never flies away', (_, create) => {
      const balloon = create();

      jest.spyOn(Math, 'random').mockReturnValue(0);
      expect(getAnimation(balloon)).toBeInstanceOf(RubberTear);
    });

    test('the bubble balloon bursts into dots', () => {
      expect(getAnimation(new Bubble())).toBeInstanceOf(Dots);
    });

    test('the splitter balloon only peels when it splits', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      const root = new Splitter();
      const child = new Splitter(root, [0, 0], 0);
      const grandchild = new Splitter(child, [0, 0], 0);

      expect(getAnimation(root)).toBeInstanceOf(Peel);
      expect(getAnimation(child)).toBeInstanceOf(Peel);
      expect(getAnimation(grandchild)).toBeInstanceOf(RubberTear);
    });
  });
});
