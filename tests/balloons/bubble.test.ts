import fs from 'fs';
import path from 'path';
import Balloon from '@/balloon';
import { Bubble } from '@/balloons';

const artwork = (dir: string, file: string): string =>
  fs.readFileSync(
    path.resolve(__dirname, `../../resources/balloons/${dir}/${file}`),
    'utf8'
  );

describe('Bubble Balloon', () => {
  let balloon: Bubble;

  beforeEach(() => {
    balloon = new Bubble();
  });

  test('Bubble balloon extends the Balloon class', () => {
    expect(balloon).toBeInstanceOf(Balloon);
  });

  test('Bubble balloon has correct name', () => {
    expect(balloon.name).toBe('bubble');
  });

  test('Bubble balloon has static spawn_chance property', () => {
    expect(Bubble).toHaveProperty('spawn_chance');
    expect(typeof Bubble.spawn_chance).toBe('number');
    expect(Bubble.spawn_chance).toBeGreaterThanOrEqual(0);
    expect(Bubble.spawn_chance).toBeLessThanOrEqual(1);
  });

  test('Bubble balloon has required options', () => {
    expect(balloon.options).toHaveProperty('imageUrl');
    expect(balloon.options).toHaveProperty('riseDuration');
    expect(balloon.options).toHaveProperty('swingDuration');
    expect(balloon.options).toHaveProperty('swingOffset');
  });

  test('Bubble artwork shares the silhouette of the default balloon', () => {
    const bubble = artwork('bubble', 'bubble.svg');
    const defaultBalloon = artwork('default', 'balloon.svg');

    expect(bubble).toContain('viewBox="0 0 128 128"');
    [
      'M 64 88.5 m 1 0 q -2 1.5 -1 5 q 3 7.5 1 15 q -3 5 -1 12',
      'M 64 77 l -8 8 q 8 6 16 0 Z',
    ].forEach((pathData) => {
      expect(defaultBalloon).toContain(pathData);
      expect(bubble).toContain(pathData);
    });
    ['cx="64"', 'cy="42"', 'rx="30"', 'ry="35"'].forEach((coordinate) => {
      expect(bubble).toContain(coordinate);
    });
    expect(bubble).toContain('stroke="rgb(30, 40, 90)"');
    expect(bubble).toContain('stroke-dasharray="4 10 4 12 200"');
    expect(bubble).toContain('stroke-dasharray="21 100"');

    // Bubble-specific colors
    expect(bubble).toContain('#E0F6FF');
    expect(bubble).toContain('#87CEEB');
  });
});
