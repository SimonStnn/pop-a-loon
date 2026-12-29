import fs from 'fs';
import fetchMock from 'jest-fetch-mock';
import path from 'path';
import * as balloons from '@/balloons';
import { BalloonContainerId } from '@/const';

fetchMock.enableMocks();

const resources = path.join(__dirname, '../resources/balloons');
const stylesheets = (fs.readdirSync(resources, { recursive: true }) as string[])
  .filter((file) => file.endsWith('.css'))
  .map((file): [string, string] => [
    file,
    fs.readFileSync(path.join(resources, file), 'utf8'),
  ]);

/** The rules of a stylesheet, parsed by the browser environment. */
function getRules(css: string): CSSRule[] {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  const rules = Array.from(style.sheet!.cssRules);
  style.remove();
  return rules;
}

describe('The page a balloon is on', () => {
  test.each(stylesheets)('is not styled by %s', (_, css) => {
    const rules = getRules(css);
    expect(rules.length).toBeGreaterThan(0);

    const selectors = rules.flatMap(
      (rule) => (rule as CSSStyleRule).selectorText?.split(',') ?? []
    );
    selectors.forEach((selector) =>
      expect(selector.trim()).toMatch(
        new RegExp(`^#${BalloonContainerId}(?![\\w-])`)
      )
    );
  });

  test.each(stylesheets)('keeps its own animations with %s', (_, css) => {
    const names = Array.from(
      css.matchAll(/@keyframes\s+([\w-]+)/g),
      (m) => m[1]
    );
    names.forEach((name) => expect(name).toMatch(/^pop-a-loon-/));

    // Every animation that is used has to exist under its new name
    const used = css.match(/animation(-name)?:[^;]+;/g)?.join(' ') ?? '';
    names.forEach((name) => {
      if (used.includes(name.replace('pop-a-loon-', '')))
        expect(used).toContain(name);
    });
  });

  describe('with a balloon', () => {
    beforeEach(() => {
      fetchMock.resetMocks();
      fetchMock.mockResponse('.x {}');
      HTMLImageElement.prototype.decode = async () => {};
      Element.prototype.animate = jest.fn(() => ({}) as Animation);
      jest
        .spyOn(window.HTMLMediaElement.prototype, 'play')
        .mockImplementation(async () => {});
      jest
        .spyOn(window.HTMLMediaElement.prototype, 'load')
        .mockImplementation(() => {});
      jest
        .spyOn(HTMLImageElement.prototype, 'getBoundingClientRect')
        .mockReturnValue({ left: 9, top: 9, width: 50, height: 50 } as DOMRect);
      document.head.innerHTML = '<title>Page</title>';
      document.body.innerHTML =
        '<main class="balloon"><i class="particle">Page</i></main>';
    });

    afterEach(() => {
      jest.restoreAllMocks();
      document.body.innerHTML = '';
      delete (Element.prototype as any).animate;
      delete (HTMLImageElement.prototype as any).decode;
    });

    test.each(Object.entries(balloons))(
      'only gets the container from %s',
      async (_, BalloonType) => {
        const root = document.documentElement;
        const before = root.outerHTML;
        // The page without the container
        const page = () => {
          const copy = root.cloneNode(true) as HTMLElement;
          copy.querySelector(`#${BalloonContainerId}`)?.remove();
          return copy.outerHTML;
        };

        const balloon = new BalloonType();
        await balloon.rise();
        const container = document.getElementById(BalloonContainerId)!;
        expect(container.contains(balloon.element)).toBe(true);
        expect(page()).toBe(before);

        await balloon.pop(new MouseEvent('click', { clientX: 5, clientY: 5 }));
        expect(container.querySelector('.balloon-pop-fragment')).not.toBeNull();
        expect(page()).toBe(before);
      }
    );
  });
});
