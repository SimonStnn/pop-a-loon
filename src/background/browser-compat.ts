import browser from 'webextension-polyfill';

export async function getIdleState(detectionInterval: number): Promise<string> {
  if (typeof browser.idle?.queryState !== 'function') return 'active';

  try {
    return await browser.idle.queryState(detectionInterval);
  } catch {
    // Safari has no idle API. The active-tab check still prevents spawning
    // when no usable browser tab is available.
    return 'active';
  }
}

export async function setBadgeColors(backgroundColor: string, color: string) {
  const operations: (Promise<void> | void)[] = [];

  if (typeof browser.action.setBadgeBackgroundColor === 'function') {
    operations.push(
      browser.action.setBadgeBackgroundColor({ color: backgroundColor })
    );
  }
  if (typeof browser.action.setBadgeTextColor === 'function') {
    operations.push(browser.action.setBadgeTextColor({ color }));
  }

  await Promise.allSettled(operations);
}

export function selectInjectableTab(tabs: browser.Tabs.Tab[]) {
  const candidates = tabs.filter(
    (tab) => tab.id !== undefined && /^https?:\/\//.test(tab.url ?? '')
  );
  if (candidates.length === 0) return undefined;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
