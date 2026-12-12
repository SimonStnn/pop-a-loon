import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Separator } from '@/components/ui/separator';
import remote from '@/remote';
import { getBrowser } from '@/utils';

const chromewebstoreUrl =
  'https://chromewebstore.google.com/detail/pop-a-loon/pahcoancbdjmffpmfbnjablnabomdocp/reviews';
const firefoxAddonUrl =
  'https://addons.mozilla.org/.../firefox/addon/pop-a-loon/';
const discordUrl = 'https://discord.gg/gw5zeYScfq';
const privacyPolicyUrl =
  'https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md';

export default () => {
  const [isAvailable, setIsAvailable] = useState<boolean>(true);

  useEffect(() => {
    remote.isAvailable().then(setIsAvailable);
  }, []);

  return (
    <footer className="flex items-center justify-center gap-2">
      <Button
        asChild
        variant="link"
        className="h-6 p-0 text-xs font-thin text-muted-foreground"
      >
        <a
          target="_blank"
          rel="noreferrer noopener"
          href="https://github.com/SimonStnn/pop-a-loon"
        >
          Github
        </a>
      </Button>
      <Separator orientation="vertical" className="max-h-3" />
      <Button
        asChild
        variant="link"
        className="h-6 p-0 text-xs font-thin text-muted-foreground"
      >
        <a target="_blank" rel="noreferrer noopener" href={discordUrl}>
          Discord
        </a>
      </Button>
      <Separator orientation="vertical" className="max-h-3" />
      <Button
        asChild
        variant="link"
        className="h-6 p-0 text-xs font-thin text-muted-foreground"
      >
        <a target="_blank" rel="noreferrer noopener" href={privacyPolicyUrl}>
          Privacy
        </a>
      </Button>
      {isAvailable && getBrowser() !== 'Safari' && (
        <>
          <Separator orientation="vertical" className="max-h-3" />
          <Button
            asChild
            variant="link"
            className="h-6 p-0 text-xs font-thin text-muted-foreground"
          >
            <a
              target="_blank"
              rel="noreferrer noopener"
              href={
                getBrowser() === 'Firefox' ? firefoxAddonUrl : chromewebstoreUrl
              }
            >
              Leave a review
            </a>
          </Button>
        </>
      )}
    </footer>
  );
};
