import fetchMock from 'jest-fetch-mock';
import { importStylesheet } from '@/utils';

fetchMock.enableMocks();

test('constructed stylesheets avoid inline style elements', async () => {
  const replaceSync = jest.fn();
  (globalThis as any).CSSStyleSheet = class {
    replaceSync = replaceSync;
  };
  let sheets: CSSStyleSheet[] = [];
  Object.defineProperty(document, 'adoptedStyleSheets', {
    configurable: true,
    get: () => sheets,
    set: (value: CSSStyleSheet[]) => {
      sheets = value;
    },
  });
  fetchMock.mockResponseOnce('.balloon { display: block; }');

  await importStylesheet('safari-csp-test', 'styles.css');

  expect(replaceSync).toHaveBeenCalledWith('.balloon { display: block; }');
  expect(document.adoptedStyleSheets).toHaveLength(1);
  expect(document.getElementById('safari-csp-test')).toBeNull();

  delete (document as any).adoptedStyleSheets;
  delete (globalThis as any).CSSStyleSheet;
});
