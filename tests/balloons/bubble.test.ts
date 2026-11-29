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

  test('Bubble artwork is a round bubble without a knot or string', () => {
    const bubble = artwork('bubble', 'bubble.svg');
    const defaultBalloon = artwork('default', 'balloon.svg');

    expect(bubble).toContain('viewBox="0 0 128 128"');
    expect(bubble).toContain('cx="64"');
    expect(bubble).toContain('cy="64"');
    expect(bubble).toContain('r="56"');
    expect(bubble).not.toContain('<ellipse');
    expect(bubble).not.toContain('<path');

    // Keeps the shared dash pattern and shine, with the original bubble border color
    expect(defaultBalloon).toContain('stroke-dasharray="4 10 4 12 200"');
    expect(bubble).toContain('stroke-dasharray="4 10 4 12 200"');
    expect(bubble).toContain('stroke="#87CEEB"');
    expect(bubble).toContain('stroke="rgb(255, 240, 240)"');
    expect(bubble).toContain('stroke-dasharray="21 100"');

    // Bubble-specific colors
    expect(bubble).toContain('stop-color: #E0F6FF');
    expect(bubble).toContain('stop-color: #87CEEB');
  });

  test('Bubble artwork is translucent', () => {
    const bubble = artwork('bubble', 'bubble.svg');
    const opacities = [...bubble.matchAll(/stop-opacity:\s*([\d.]+)/g)].map(
      (match) => Number(match[1])
    );

    expect(opacities).toEqual([0.5, 0.3]);
  });
});
