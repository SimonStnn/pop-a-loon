import browser from 'webextension-polyfill';

export type BrowserName = 'Chrome' | 'Firefox' | 'Safari';

/** On which websites the user lets balloons appear. */
export type WebsiteAccess = 'all' | 'some' | 'none';

export abstract class BrowserCompatibility {
  abstract readonly name: BrowserName;

  static create(browserName?: string): BrowserCompatibility {
    const name = browserName?.toLowerCase() || detectBrowser();
    switch (name) {
      case 'firefox':
        return new FirefoxBrowserCompatibility();
      case 'safari':
        return new SafariBrowserCompatibility();
      default:
        return new ChromeBrowserCompatibility();
    }
  }

  getIdleState(detectionInterval: number): Promise<string> {
    if (typeof browser.idle?.queryState !== 'function') {
      return Promise.resolve('active');
    }

    return browser.idle.queryState(detectionInterval).catch(() => 'active');
  }

  async setBadgeColors(backgroundColor: string, color: string) {
    const operations: (Promise<void> | void)[] = [];
    const action = this.getAction();

    if (typeof action.setBadgeBackgroundColor === 'function') {
      operations.push(
        action.setBadgeBackgroundColor({ color: backgroundColor })
      );
    }
    if (typeof action.setBadgeTextColor === 'function') {
      operations.push(action.setBadgeTextColor({ color }));
    }

    await Promise.allSettled(operations);
  }

  async setBadgeNumber(text: string) {
    await this.getAction().setBadgeText({ text });
  }

  /** Active tabs in normal browser windows that are not minimized. */
  async getVisibleActiveTabs(): Promise<browser.Tabs.Tab[]> {
    const windows = await browser.windows.getAll({
      populate: true,
      windowTypes: ['normal'],
    });
    return windows
      .filter((window) => window.state !== 'minimized')
      .flatMap((window) => window.tabs?.filter((tab) => tab.active) ?? []);
  }

  async getWebsiteAccess(): Promise<WebsiteAccess> {
    const { origins } = await browser.permissions.getAll();
    return origins?.length === 0 ? 'none' : 'all';
  }

  /** The store page of this browser, if the extension is listed there. */
  abstract getStoreUrl(): string | undefined;

  getReviewUrl(): string | undefined {
    return this.getStoreUrl();
  }

  protected getAction() {
    return browser.action;
  }
}

export class ChromeBrowserCompatibility extends BrowserCompatibility {
  readonly name = 'Chrome' as const;

  getStoreUrl() {
    return 'https://chromewebstore.google.com/detail/pop-a-loon/pahcoancbdjmffpmfbnjablnabomdocp';
  }

  getReviewUrl() {
    return `${this.getStoreUrl()}/reviews`;
  }
}

export class FirefoxBrowserCompatibility extends BrowserCompatibility {
  readonly name = 'Firefox' as const;

  getStoreUrl() {
    return 'https://addons.mozilla.org/firefox/addon/pop-a-loon/';
  }

  protected getAction() {
    return browser.action ?? (browser as any).browserAction;
  }
}

export class SafariBrowserCompatibility extends BrowserCompatibility {
  readonly name = 'Safari' as const;

  getIdleState(_detectionInterval: number): Promise<string> {
    // Safari has no idle API; the active-tab check is the fallback.
    return Promise.resolve('active');
  }

  async setBadgeColors(
    _backgroundColor: string,
    _color: string
  ): Promise<void> {
    // Safari does not support badge text color and ignores background color.
  }

  /**
   * Safari asks the user for access to every website whose tab is read, and
   * waits up to two minutes for the answer. By then the spawn token has
   * expired, so one tab without access would cost the user the balloon. The url
   * filter only matches tabs the extension already has access to, and reading
   * windows without their tabs never asks.
   */
  async getVisibleActiveTabs() {
    const [windows, tabs] = await Promise.all([
      browser.windows.getAll({ windowTypes: ['normal'] }),
      browser.tabs.query({
        active: true,
        url: browser.runtime.getManifest().host_permissions,
      }),
    ]);
    const visible = new Set(
      windows
        .filter((window) => window.state !== 'minimized')
        .map((window) => window.id)
    );
    return tabs.filter((tab) => visible.has(tab.windowId));
  }

  /** Safari grants no website at installation, and lets the user pick some. */
  async getWebsiteAccess(): Promise<WebsiteAccess> {
    const origins = browser.runtime.getManifest().host_permissions;
    if (await browser.permissions.contains({ origins })) return 'all';
    return super
      .getWebsiteAccess()
      .then((access) => (access === 'none' ? 'none' : 'some'));
  }

  getStoreUrl() {
    return process.env.SAFARI_APP_STORE_URL || undefined;
  }
}

function detectBrowser(): string {
  const userAgent = navigator.userAgent.toLowerCase();
  if (/firefox/i.test(userAgent)) return 'firefox';
  if (/safari/i.test(userAgent) && !/chrome|chromium|crios/i.test(userAgent)) {
    return 'safari';
  }
  return 'chrome';
}

export const browserCompatibility = BrowserCompatibility.create(
  process.env.BROWSER
);
