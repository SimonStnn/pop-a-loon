import Default, { BalloonOptions, PopOptions } from './default';
import { getBalloonContainer, random } from '@/utils';
import type { Season } from '@/balloon';

const SPARKLE_COUNT = 18;
const FLASH_DURATION = 380;
/** The fuse runs from 4.1% to 26.6% above the bottom of the square artwork. */
const FUSE_BOTTOM = 4.1;
const FUSE_TOP = 26.6;
const SPARKLE_COLORS = [
  '#ffffff',
  '#fff3b0',
  '#ffe066',
  '#ffb703',
  '#ff7b00',
  '#ff4d6d',
];
const FIREWORK_COLORS = [
  '#ff4d6d',
  '#ffd166',
  '#ffe066',
  '#ff9f1c',
  '#4cc9f0',
  '#f72585',
  '#b5179e',
  '#ffffff',
];

type Burst = {
  x: number;
  y: number;
  delay: number;
  particles: number;
  radius: [number, number];
};

export default class Firework extends Default {
  public static readonly spawn_chance: number = 0.3;
  public static readonly season: Season = {
    start: { month: 12, day: 30 },
    end: { month: 1, day: 15 },
    timeZone: 'Europe/Brussels',
  };

  // @ts-ignore
  public get name(): 'firework' {
    return 'firework';
  }

  public get options(): BalloonOptions {
    return {
      ...super.options,
      imageUrl: 'firework.svg',
      popSoundUrl: 'firework pop v2.mp3',
      size: [55, 80],
      riseDuration: [6500, 9500],
      swingDuration: [3, 4],
      swingOffset: 4,
      waveDegrees: 2,
    };
  }

  // The firework needs a balloon that bursts
  protected readonly flyAwayChance = 0;

  public build(): void {
    super.build();
    this.importStylesheet('firework.css');
    this.createSparkles();
  }

  public async pop(event: MouseEvent, options?: PopOptions): Promise<void> {
    const rect = this.balloonImage.getBoundingClientRect();
    const originX = event?.clientX ?? rect.left + rect.width / 2;
    const originY = event?.clientY ?? rect.top + rect.height / 2;
    await super.pop(event, options);
    this.createFireworks(originX, originY);
  }

  private createSparkles(): void {
    const sparkles = document.createElement('div');
    sparkles.className = 'firework-sparkles';
    sparkles.setAttribute('aria-hidden', 'true');

    const ember = document.createElement('span');
    ember.className = 'firework-ember';
    sparkles.appendChild(ember);

    const particles = document.createDocumentFragment();
    for (let index = 0; index < SPARKLE_COUNT; index += 1) {
      const sparkle = document.createElement('i');
      sparkle.className = 'firework-sparkle';
      const duration = random(650, 1150);
      sparkle.style.setProperty(
        '--sparkle-start',
        `${random(FUSE_BOTTOM, FUSE_TOP).toFixed(1)}%`
      );
      sparkle.style.setProperty('--sparkle-x', `${random(-22, 22)}px`);
      sparkle.style.setProperty('--sparkle-y', `${random(45, 125)}px`);
      sparkle.style.setProperty('--sparkle-size', `${random(5, 10)}px`);
      sparkle.style.setProperty('--sparkle-color', random(SPARKLE_COLORS));
      sparkle.style.setProperty('--sparkle-duration', `${duration}ms`);
      sparkle.style.setProperty('--sparkle-delay', `${-random(0, duration)}ms`);
      particles.appendChild(sparkle);
    }
    sparkles.appendChild(particles);
    this.waveElement.appendChild(sparkles);
  }

  private createFireworks(originX: number, originY: number): void {
    const explosion = document.createElement('div');
    explosion.className = 'firework-explosion';
    explosion.setAttribute('aria-hidden', 'true');
    explosion.style.left = `${originX}px`;
    explosion.style.top = `${originY}px`;

    const bursts: Burst[] = [
      { x: 0, y: 0, delay: 0, particles: 20, radius: [90, 170] },
      {
        x: random(-70, 70),
        y: random(-50, 30),
        delay: 180,
        particles: 14,
        radius: [60, 120],
      },
      {
        x: random(-90, 90),
        y: random(-70, 40),
        delay: 360,
        particles: 14,
        radius: [60, 120],
      },
    ];

    let endTime = 0;
    const particles = document.createDocumentFragment();
    for (const burst of bursts) {
      const flashSize = burst.radius[1] * 2;
      const flash = document.createElement('i');
      flash.className = 'firework-flash';
      flash.style.left = `${burst.x}px`;
      flash.style.top = `${burst.y}px`;
      flash.style.setProperty('--flash-size', `${flashSize}px`);
      flash.style.setProperty('--flash-duration', `${FLASH_DURATION}ms`);
      flash.style.setProperty('--flash-delay', `${burst.delay}ms`);
      particles.appendChild(flash);
      endTime = Math.max(endTime, burst.delay + FLASH_DURATION);

      const color = random(FIREWORK_COLORS);
      for (let index = 0; index < burst.particles; index += 1) {
        const particle = document.createElement('i');
        particle.className = 'firework-burst';
        const angle =
          (index / burst.particles) * Math.PI * 2 + random(-0.15, 0.15);
        const distance = random(burst.radius[0], burst.radius[1]);
        const duration = random(700, 1100);
        particle.style.left = `${burst.x}px`;
        particle.style.top = `${burst.y}px`;
        particle.style.setProperty(
          '--burst-x',
          `${(Math.cos(angle) * distance).toFixed(1)}px`
        );
        particle.style.setProperty(
          '--burst-y',
          `${(Math.sin(angle) * distance).toFixed(1)}px`
        );
        particle.style.setProperty('--burst-fall', `${random(40, 90)}px`);
        particle.style.setProperty('--burst-size', `${random(3, 6)}px`);
        particle.style.setProperty(
          '--burst-color',
          random(1) < 0.2 ? '#ffffff' : color
        );
        particle.style.setProperty('--burst-duration', `${duration}ms`);
        particle.style.setProperty('--burst-delay', `${burst.delay}ms`);
        particles.appendChild(particle);
        endTime = Math.max(endTime, burst.delay + duration);
      }
    }

    explosion.appendChild(particles);
    getBalloonContainer().appendChild(explosion);
    window.setTimeout(() => explosion.remove(), endTime + 300);
  }
}
