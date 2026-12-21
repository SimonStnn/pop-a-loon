import fetchMock from 'jest-fetch-mock';
import Balloon from '@/balloon';
import { Firework } from '@/balloons';
import { isInSeason } from '@/utils';

jest.mock('@/managers/storage', () => ({
  __esModule: true,
  default: {
    sync: { get: jest.fn(async () => ({ popVolume: 70 })) },
    local: { get: jest.fn(async () => undefined) },
  },
}));

fetchMock.enableMocks();

describe('Firework Balloon', () => {
  let balloon: Firework;

  beforeEach(() => {
    balloon = new Firework();
    fetchMock.resetMocks();
    jest
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.body.innerHTML = '';
  });

  test('Firework balloon extends the Balloon class', () => {
    expect(balloon).toBeInstanceOf(Balloon);
  });

  test('Firework balloon has correct name', () => {
    expect(balloon.name).toBe('firework');
    expect(balloon.name).toBe(Firework.name.toLowerCase());
  });

  test('Firework balloon has static spawn_chance property', () => {
    expect(Firework).toHaveProperty('spawn_chance');
    expect(typeof Firework.spawn_chance).toBe('number');
    expect(Firework.spawn_chance).toBeGreaterThanOrEqual(0);
    expect(Firework.spawn_chance).toBeLessThanOrEqual(1);
  });

  test('uses its firework artwork and its own pop sound', () => {
    expect(balloon.balloonImageUrl).toContain('/firework/firework.svg');
    expect(balloon.popSoundUrl).toContain('/firework/firework pop v1.mp3');
  });

  test('only sways a little', () => {
    expect(balloon.options.swingOffset).toBeLessThanOrEqual(5);
    expect(balloon.options.waveDegrees).toBeLessThanOrEqual(3);
  });

  test.each([
    ['2026-12-29', false],
    ['2026-12-30', true],
    ['2026-12-31', true],
    ['2027-01-01', true],
    ['2027-01-15', true],
    ['2027-01-16', false],
    ['2027-06-15', false],
  ])('season returns %s for %s', (date, expected) => {
    expect(isInSeason(Firework.season!, new Date(`${date}T12:00:00Z`))).toBe(
      expected
    );
  });

  test('adds sparkles to the bottom of the balloon when built', () => {
    balloon.build();

    const sparkles = balloon.element.querySelector('.firework-sparkles');
    expect(sparkles).not.toBeNull();
    expect(sparkles?.parentElement).toBe(balloon.waveElement);
    expect(sparkles?.querySelector('.firework-ember')).not.toBeNull();
    const sparkleElements = sparkles?.querySelectorAll('.firework-sparkle');
    expect(sparkleElements).toHaveLength(18);
    sparkleElements?.forEach((sparkle) => {
      const start = parseFloat(
        (sparkle as HTMLElement).style.getPropertyValue('--sparkle-start')
      );
      expect(start).toBeGreaterThanOrEqual(4.1);
      expect(start).toBeLessThanOrEqual(26.6);
    });
  });

  test('creates firework explosions when popped', async () => {
    balloon.build();
    document.body.appendChild(balloon.element);

    await balloon.pop(new MouseEvent('click', { clientX: 200, clientY: 300 }));

    const explosion = document.querySelector('.firework-explosion');
    expect(explosion).not.toBeNull();
    expect((explosion as HTMLElement).style.left).toBe('200px');
    expect((explosion as HTMLElement).style.top).toBe('300px');
    expect(explosion?.querySelectorAll('.firework-flash')).toHaveLength(3);
    expect(
      explosion?.querySelectorAll('.firework-burst').length
    ).toBeGreaterThan(0);
    expect(balloon.isRemoved()).toBe(true);
  });
});
