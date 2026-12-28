import Default, { BalloonOptions } from './default';
import { getBalloonContainer, random } from '@/utils';
import type { Season } from '@/balloon';
import type { BalloonName } from '@/const';

const SNOW_PARTICLE_COUNT = 72;
const SNOW_DURATION_MS = 5000;
const SVG_NS = 'http://www.w3.org/2000/svg';
const SNOWFLAKE_PATH =
  'M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M12 2 9.5 5M12 2l2.5 3m-2.5 14-2.5-3m2.5 3 2.5-3M3.34 7l4 .2M3.34 7l1.5 3.6m13.82 2.6 1.5 3.6m-1.5-3.6 4-.2M3.34 17l4-.2m-4 .2 1.5-3.6m13.82-2.6 1.5-3.6m-1.5 3.6 4 .2';

/** Built with DOM calls, not innerHTML, which Firefox's add-on review flags. */
function createSnowflakeSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', SNOWFLAKE_PATH);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-width', '1.8');
  svg.appendChild(path);
  return svg;
}

export default class Christmas extends Default {
  public static readonly spawn_chance: number = 0.3;
  public static readonly season: Season = {
    start: { month: 11, day: 15 },
    end: { month: 12, day: 30 },
    timeZone: 'Europe/Brussels',
  };

  public get name(): BalloonName {
    return 'christmas';
  }

  public get options(): BalloonOptions {
    return {
      ...super.options,
      imageUrl: 'balloon.svg',
      popSoundUrl: 'pop.mp3',
    };
  }

  // The snow needs a balloon that bursts
  protected readonly flyAwayChance = 0;

  public build(): void {
    super.build();
    this.importStylesheet('christmas.css');
  }

  public async pop(event: MouseEvent): Promise<void> {
    super.pop(event);
    this.createSnow(event);
  }

  private createSnow(event?: MouseEvent): void {
    const snow = document.createElement('div');
    snow.className = 'christmas-snow';
    snow.setAttribute('aria-hidden', 'true');
    const originX = event?.clientX ?? window.innerWidth / 2;
    const originY = event?.clientY ?? window.innerHeight / 2;
    snow.style.left = `${originX}px`;
    snow.style.top = `${originY}px`;

    const particles = document.createDocumentFragment();
    for (let index = 0; index < SNOW_PARTICLE_COUNT; index += 1) {
      const particle = document.createElement('i');
      particle.className = 'christmas-snowflake';
      const angle = random(0, Math.PI * 2);
      const distance = Math.sqrt(Math.random()) * random(70, 220);
      const burstX = Math.cos(angle) * distance;
      const burstY = Math.sin(angle) * distance;
      const fallX = burstX + random(-70, 70);
      const fallY = window.innerHeight - originY + random(20, 80);
      particle.style.setProperty('--snow-size', `${random(8, 15)}px`);
      particle.style.setProperty('--snow-burst-x', `${burstX}px`);
      particle.style.setProperty('--snow-burst-y', `${burstY}px`);
      particle.style.setProperty('--snow-fall-x', `${fallX}px`);
      particle.style.setProperty('--snow-fall-y', `${fallY}px`);
      particle.style.setProperty('--snow-rotation', `${random(-540, 540)}deg`);
      particle.style.setProperty(
        '--snow-duration',
        `${random(3500, SNOW_DURATION_MS)}ms`
      );
      particle.appendChild(createSnowflakeSvg());
      particles.appendChild(particle);
    }

    snow.appendChild(particles);
    getBalloonContainer().appendChild(snow);
    window.setTimeout(() => snow.remove(), SNOW_DURATION_MS + 300);
  }
}
