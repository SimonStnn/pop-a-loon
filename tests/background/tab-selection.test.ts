import { selectInjectableTab } from '@/background/tab-selection';

test('tab selection rejects empty and non-HTTP lists', () => {
  expect(selectInjectableTab([])).toBeUndefined();
  expect(
    selectInjectableTab([
      { id: 1, url: 'chrome://extensions' },
      { id: 2, url: 'about:blank' },
      { id: 3 },
    ] as any)
  ).toBeUndefined();

  expect(
    selectInjectableTab([{ id: 4, url: 'https://example.com' }] as any)?.id
  ).toBe(4);
});
