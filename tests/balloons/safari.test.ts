import fetchMock from 'jest-fetch-mock';

fetchMock.enableMocks();

const svg = '<svg width="128px" height="128px"><path d="M0 0h1"/></svg>';

async function buildBalloon(browserName: string) {
  jest.resetModules();
  process.env.BROWSER = browserName;
  jest.doMock('@/managers/storage', () => ({
    __esModule: true,
    default: { sync: { get: async () => ({ popVolume: 70 }) } },
  }));
  const { Default } = await import('@/balloons');
  const balloon = new Default();
  balloon.build();
  // Let the artwork load.
  await new Promise((resolve) => setTimeout(resolve, 0));
  return balloon;
}

beforeEach(() => {
  fetchMock.mockResponse(svg);
  (globalThis as any).CSSStyleSheet = class {
    replaceSync = jest.fn();
  };
  (document as any).adoptedStyleSheets = [];
});

afterEach(() => {
  delete process.env.BROWSER;
  delete (globalThis as any).popALoonStylesheets;
  delete (document as any).adoptedStyleSheets;
});

test.each(['chrome', 'firefox'])('%s keeps a plain image', async (name) => {
  const { balloonImage } = await buildBalloon(name);

  expect(balloonImage.tagName).toBe('IMG');
  expect((balloonImage as HTMLImageElement).src).toContain('balloon.svg');
});

test('Safari inlines the artwork, and pop pieces copy it', async () => {
  const { balloonImage } = await buildBalloon('safari');
  expect(balloonImage.tagName).toBe('SPAN');
  expect(balloonImage.querySelector('svg path')).not.toBeNull();

  Element.prototype.animate = jest.fn(() => ({}) as Animation);
  balloonImage.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 60, height: 60 }) as DOMRect;
  const { RubberTear } = await import('@/pop-animations');
  new RubberTear(balloonImage).play();

  const pieces = document.querySelectorAll('.balloon-pop-fragment');
  expect(pieces.length).toBeGreaterThan(1);
  pieces.forEach((piece) => {
    expect(piece.querySelector('svg path')).not.toBeNull();
  });
});
