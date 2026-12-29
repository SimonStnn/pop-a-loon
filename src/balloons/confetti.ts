import Default from './default';
import { balloonResourceLocation } from '@/balloon';
import { getBalloonContainer, joinPaths, loadImage, random } from '@/utils';
import type { BalloonName } from '@/const';

const PARTICLE_COUNT = 100;
const CONFETTI_DURATION_MS = 750;

export default class Confetti extends Default {
  public static readonly spawn_chance: number = 0.1;
  public get name(): BalloonName {
    return 'confetti';
  }

  // The confetti needs a balloon that bursts
  protected readonly flyAwayChance = 0;

  private readonly mask = document.createElement('img');

  public build(): void {
    super.build();
    this.importStylesheet('confetti.css');

    this.element.firstChild?.firstChild?.appendChild(this.mask);
    this.waitFor(
      loadImage(
        this.mask,
        joinPaths(balloonResourceLocation, this.name, 'mask.png')
      )
    );
    this.mask.style.position = 'relative';
    this.mask.style.top = `calc(-${this.element.style.height} - 12px)`;
    this.mask.style.left = '0';
    // Give it a random rotation
    this.mask.style.transform = `rotate(${Math.random() * 360}deg)`;
  }

  public async pop(event: MouseEvent) {
    // Measure the balloon before it is removed
    const rect = this.balloonImage.getBoundingClientRect();
    const x = event?.clientX ?? rect.left + rect.width / 2;
    const y = event?.clientY ?? rect.top + rect.height / 2;
    super.pop(event);
    this.throwConfetti(x, y);
  }

  /** Throw confetti from a point in the viewport. */
  private throwConfetti(x: number, y: number): void {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-burst';
    confetti.setAttribute('aria-hidden', 'true');
    confetti.style.left = `${x}px`;
    confetti.style.top = `${y}px`;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const particle = document.createElement('i');
      particle.className = 'confetti-particle';
      const angle = random(Math.PI * 2);
      const radius = random(250);
      const particleX = radius * Math.cos(angle);
      const particleY = radius * Math.sin(angle);
      particle.style.transform = `translate3d(${particleX}px, ${particleY}px, 0) rotate(${random(360)}deg)`;
      particle.style.background = `hsl(${random(360)}, 100%, 50%)`;
      confetti.appendChild(particle);
    }

    getBalloonContainer().appendChild(confetti);
    setTimeout(() => confetti.remove(), CONFETTI_DURATION_MS + 300);
  }
}
