import React, { useEffect, useState } from 'react';
import browser from 'webextension-polyfill';
import {
  browserCompatibility,
  type WebsiteAccess,
} from '@/browser/browser-compatibility';
import { Button } from '@/components/ui/button';
import { askOriginPermissions, safariAccessHelp } from '@/utils';

/** Safari gives no access at installation, so ask for it here. */
export default () => {
  const [access, setAccess] = useState<WebsiteAccess>('none');
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    const refresh = async () =>
      setAccess(await browserCompatibility.getWebsiteAccess());
    refresh();
    browser.permissions.onAdded.addListener(refresh);
    browser.permissions.onRemoved.addListener(refresh);
    // The user may come back from Safari's settings.
    window.addEventListener('focus', refresh);
    return () => {
      browser.permissions.onAdded.removeListener(refresh);
      browser.permissions.onRemoved.removeListener(refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  if (access === 'all') {
    return (
      <p className="text-sm text-muted-foreground">
        All set: balloons can appear on every website.
      </p>
    );
  }

  const ask = async () => {
    await askOriginPermissions();
    setAccess(await browserCompatibility.getWebsiteAccess());
    setAsked(true);
  };

  return (
    <div className="grid justify-items-start gap-2 text-left">
      <p className="text-sm text-muted-foreground">
        {access === 'some'
          ? 'Balloons only appear on the websites you allowed.'
          : 'Safari keeps balloons off websites until you allow Pop-a-loon there.'}{' '}
        Pop-a-loon never collects what is on the page.
      </p>
      <Button size="sm" onClick={ask}>
        Allow on every website
      </Button>
      {asked && (
        <p role="status" className="text-sm font-medium">
          {safariAccessHelp}
        </p>
      )}
    </div>
  );
};
