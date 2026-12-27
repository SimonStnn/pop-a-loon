import fetchMock from 'jest-fetch-mock';

fetchMock.enableMocks();

const css = '.balloon { display: block; }';
let sheets: CSSStyleSheet[];
let assignSheets: jest.Mock;

async function loadImportStylesheet(browserName: string) {
  jest.resetModules();
  process.env.BROWSER = browserName;
  return (await import('@/utils')).importStylesheet;
}

beforeEach(() => {
  document.body.innerHTML = '';
  sheets = [];
  assignSheets = jest.fn((value: CSSStyleSheet[]) => {
    sheets = value;
  });
  (globalThis as any).CSSStyleSheet = class {
    replaceSync = jest.fn();
  };
  Object.defineProperty(document, 'adoptedStyleSheets', {
    configurable: true,
    get: () => sheets,
    set: assignSheets,
  });
  fetchMock.mockResponse(css);
});

afterEach(() => {
  delete process.env.BROWSER;
  delete (globalThis as any).popALoonStylesheets;
  delete (document as any).adoptedStyleSheets;
  delete (globalThis as any).CSSStyleSheet;
});

test('Safari uses constructed stylesheets to avoid the page CSP', async () => {
  // Every spawn re-runs the content script with fresh module state.
  for (let spawn = 0; spawn < 2; spawn++) {
    const importStylesheet = await loadImportStylesheet('safari');
    await importStylesheet('csp-test', 'styles.css');
  }

  expect(sheets).toHaveLength(1);
  expect(sheets[0].replaceSync).toHaveBeenCalledWith(css);
  expect(document.getElementById('csp-test')).toBeNull();
});

test.each(['chrome', 'firefox'])(
  '%s uses one <style> element and never touches adoptedStyleSheets',
  async (browserName) => {
    // Every spawn re-runs the content script with fresh module state.
    for (let spawn = 0; spawn < 2; spawn++) {
      const importStylesheet = await loadImportStylesheet(browserName);
      await importStylesheet('style-test', 'styles.css');
    }

    expect(assignSheets).not.toHaveBeenCalled();
    expect(document.querySelectorAll('#style-test')).toHaveLength(1);
    expect(document.getElementById('style-test')?.textContent).toBe(css);
  }
);
