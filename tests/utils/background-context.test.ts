import browser from 'webextension-polyfill';
import { isRunningInBackground } from '@/utils';

describe('isRunningInBackground', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
    delete (browser as any).extension;
  });

  test('is true in the background page while the popup is open', () => {
    // Firefox wakes its background page while the popup view already exists.
    (browser as any).extension = {
      getViews: () => [{ location: { href: 'moz-extension://id/popup.html' } }],
    };
    window.history.pushState({}, '', '/_generated_background_page.html');
    expect(isRunningInBackground()).toBe(true);
  });

  test('is false in the popup itself', () => {
    window.history.pushState({}, '', '/popup.html');
    expect(isRunningInBackground()).toBe(false);
  });
});
