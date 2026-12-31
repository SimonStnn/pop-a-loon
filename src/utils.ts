import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import browser from 'webextension-polyfill';
import { Message, BalloonContainerId } from '@/const';
import log from '@/managers/log';
import storage from '@/managers/storage';
import type { Season } from '@/balloon';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Check whether a date falls within a seasonal date range. */
export function isInSeason(season: Season, date: Date = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: season.timeZone,
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);
  const current = month * 100 + day;
  const start = season.start.month * 100 + season.start.day;
  const end = season.end.month * 100 + season.end.day;

  return start <= end
    ? current >= start && current <= end
    : current >= start || current <= end;
}

/** A shuffled copy of `items` (Fisher-Yates). */
export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** A fixed number, or a random number between `[min, max]`. */
export function randomInRange(value: number | [number, number]): number {
  return typeof value === 'number' ? value : random(value[0], value[1]);
}

export function random(max: number): number;
export function random(min: number, max: number): number;
export function random<T>(items: T[]): T;
export function random<T>(...args: T[]): T;
export function random<T>(
  ...args: [number] | [number, number] | T[] | [T[]]
): number | T {
  // Handle `max: number`
  if (args.length === 1 && typeof args[0] === 'number')
    return Math.random() * args[0];
  // Handle `items: T[]`
  else if (args.length === 1 && Array.isArray(args[0]))
    return args[0][Math.floor(random(args[0].length))];
  // Handle `min: number, max: number`
  else if (
    args.length === 2 &&
    typeof args[0] === 'number' &&
    typeof args[1] === 'number'
  ) {
    const [min, max] = args;
    return Math.random() * (max - min) + min;
  }
  // Handle `...args: T[]`
  const items = args as T[];
  return items[Math.floor(random(items.length))];
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendMessage(message: Message) {
  try {
    const res = await browser.runtime.sendMessage(message);
    if (browser.runtime.lastError) {
      log.error(
        'Error sending message:',
        message,
        '\nError message:',
        browser.runtime.lastError
      );
      browser.runtime.lastError;
    }
    return res;
  } catch (e) {}
}

export function getBrowser() {
  const userAgent = navigator.userAgent.toLocaleLowerCase();

  if (/firefox/i.test(userAgent)) {
    return 'Firefox';
  } else if (/chrome/i.test(userAgent)) {
    return 'Chrome';
  } else {
    return 'Unknown';
  }
}

/** The store page where people with the current browser can install this. */
export function getStoreUrl() {
  return getBrowser() === 'Firefox'
    ? 'https://addons.mozilla.org/firefox/addon/pop-a-loon/'
    : 'https://chromewebstore.google.com/detail/pop-a-loon/pahcoancbdjmffpmfbnjablnabomdocp';
}

export function isRunningInBackground() {
  // Only look at the current context. Firefox suspends its background page and
  // wakes it while the popup is open, so an open popup says nothing about where
  // this code runs.
  return !globalThis.location?.pathname.endsWith('/popup.html');
}

type WeightedRandomOptions<T> = {
  default?: T;
};

export function weightedRandom<T, D = null>(
  results: T[],
  weights: number[],
  options: WeightedRandomOptions<D> = {}
): T | D {
  // Calculate the total weight
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  // Generate a random number between 0 and the total weight
  const randomWeight = Math.random() * totalWeight;

  // Find the index of the selected result based on the random weight
  let weightSum = 0;
  for (let i = 0; i < results.length; i++) {
    weightSum += weights[i];
    if (randomWeight < weightSum) {
      return results[i];
    }
  }

  // Return the default value if no result was selected or null if no default was provided
  return (options.default ?? null) as D;
}

/**
 * Whether balloons can be drawn inside this full-screen element. Replaced
 * elements such as a <video> or <iframe> do not render child elements.
 */
export function canHoldBalloons(fullscreenElement: Element | null): boolean {
  if (!fullscreenElement) return true;
  return !['VIDEO', 'IFRAME', 'CANVAS', 'IMG', 'EMBED', 'OBJECT'].includes(
    fullscreenElement.tagName.toUpperCase()
  );
}

/**
 * The only element Pop-a-loon adds to a page: everything else goes inside it.
 *
 * The balloon container sits in the full-screen element when there is one:
 * anything outside it is drawn behind it.
 */
export function getBalloonContainer() {
  const fullscreen = document.fullscreenElement;
  const parent =
    fullscreen && canHoldBalloons(fullscreen) ? fullscreen : document.body;
  let container = document.getElementById(BalloonContainerId);
  if (!container) {
    container = document.createElement('div');
    container.id = BalloonContainerId;
    // Keep it out of the page's layout, also before the stylesheet is loaded
    container.style.position = 'fixed';
  }
  if (container.parentElement !== parent) parent.appendChild(container);
  return container;
}

export async function importStylesheet(
  id: string,
  href: string
): Promise<HTMLStyleElement> {
  // Only look in the container: the page can have an element with the same id
  const styleElement = Array.from(getBalloonContainer().children).find(
    (element) => element.id === id
  );
  if (styleElement) return styleElement as HTMLStyleElement;

  // Fetch the CSS file content
  const response = await fetch(href);
  const css = await response.text();

  // Create a <style> element with the CSS content
  let style = document.createElement('style');
  style.id = id;
  style.textContent = css;

  // Append the <style> element to the <head>
  getBalloonContainer().appendChild(style);
  return style;
}

/** Resolves when the image can be drawn without delay. */
export async function loadImage(
  image: HTMLImageElement,
  src: string
): Promise<void> {
  image.src = src;
  await image.decode();
}

/** Reject when the promise takes longer than the given time. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error(`Timed out after ${ms} ms`)),
      ms
    );
    promise.then(resolve, reject).finally(() => clearTimeout(timeout));
  });
}

export async function askOriginPermissions() {
  const host_permissions = await browser.runtime.getManifest().host_permissions;
  if (!host_permissions) return log.error('No host_permissions found');
  const permissions = await browser.permissions.request({
    origins: host_permissions,
  });
  log.debug('Permissions granted for', permissions);
}

export function isFullScreenVideoPlaying() {
  const fullscreenElement = document.fullscreenElement;
  if (fullscreenElement) {
    if (fullscreenElement.tagName.toLowerCase() === 'video') {
      return true;
    }
    const videos = [
      ...fullscreenElement.getElementsByTagName('video'),
      ...document.getElementsByTagName('video'),
    ];
    if (videos.length > 0) {
      return true;
    }
  }
  return false;
}

export async function isInSnooze(): Promise<boolean> {
  const snooze = await storage.sync.get('snooze');
  return snooze !== null && (snooze === -1 || Date.now() < snooze);
}

export function joinPaths(...paths: string[]): string {
  return paths
    .map((part, index) => {
      if (index === 0) {
        return part.trim().replace(/[/]*$/g, '');
      } else {
        return part.trim().replace(/(^[/]*|[/]*$)/g, '');
      }
    })
    .filter((part) => part.length)
    .join('/');
}

/** When the monthly leaderboard starts; the backend counts in UTC. */
export const startOfMonthUtc = (now: Date = new Date()): Date =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
