import browser from 'webextension-polyfill';

export function selectInjectableTab(tabs: browser.Tabs.Tab[]) {
  const candidates = tabs.filter(
    (tab) => tab.id !== undefined && /^https?:\/\//.test(tab.url ?? '')
  );
  if (candidates.length === 0) return undefined;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
