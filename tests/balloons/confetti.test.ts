import fetchMock from 'jest-fetch-mock';
import { Confetti } from '@/balloons';
import { getBalloonContainer } from '@/utils';

fetchMock.enableMocks();

describe('Confetti Balloon', () => {
  let balloon: Confetti;

  beforeEach(() => {
    balloon = new Confetti();

    fetchMock.resetMocks();
  });

  test('name should be "confetti"', () => {
    expect(balloon.name).toBe('confetti');
  });

  test('name should be the same as the class name', () => {
    expect(balloon.name).toBe('confetti');
    expect(balloon.name).toBe(Confetti.name.toLowerCase());
  });

  describe('popping', () => {
    beforeEach(() => {
      jest
        .spyOn(window.HTMLMediaElement.prototype, 'play')
        .mockImplementation(async () => {});
      getBalloonContainer().appendChild(balloon.element);
    });

    afterEach(() => {
      jest.restoreAllMocks();
      document.body.innerHTML = '';
    });

    test('throws the confetti inside the full-screen element', async () => {
      const fullscreen = document.createElement('div');
      document.body.appendChild(fullscreen);
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        value: fullscreen,
      });
      try {
        await balloon.pop(new MouseEvent('click'));
        expect(fullscreen.querySelector('.confetti-burst')).not.toBeNull();
      } finally {
        delete (document as any).fullscreenElement;
      }
    });

    test.each([
      [200, 300],
      [0, 0],
    ])('throws the confetti at the click (%i, %i)', async (x, y) => {
      await balloon.pop(new MouseEvent('click', { clientX: x, clientY: y }));

      const burst = document.querySelector<HTMLElement>('.confetti-burst')!;
      expect(burst.parentElement).toBe(getBalloonContainer());
      expect(burst.style.left).toBe(`${x}px`);
      expect(burst.style.top).toBe(`${y}px`);
      expect(burst.querySelectorAll('.confetti-particle')).toHaveLength(100);
    });
  });
});
