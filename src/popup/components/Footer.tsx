import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Separator } from '@/components/ui/separator';
import remote from '@/remote';
import { getBrowser, getStoreUrl } from '@/utils';

const discordUrl = 'https://discord.gg/gw5zeYScfq';
const privacyPolicyUrl =
  'https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md';

const FooterLink = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => (
  <Button
    asChild
    variant="link"
    className="h-6 p-0 text-xs font-thin text-muted-foreground"
  >
    <a target="_blank" rel="noreferrer noopener" href={href}>
      {children}
    </a>
  </Button>
);

const FooterSeparator = () => (
  <Separator orientation="vertical" className="max-h-3" />
);

export default () => {
  const [isAvailable, setIsAvailable] = useState<boolean>(true);

  useEffect(() => {
    remote.isAvailable().then(setIsAvailable);
  }, []);

  return (
    <footer className="flex items-center justify-center gap-2">
      <FooterLink href="https://github.com/SimonStnn/pop-a-loon">
        Github
      </FooterLink>
      <FooterSeparator />
      <FooterLink href={discordUrl}>Discord</FooterLink>
      <FooterSeparator />
      <FooterLink href={privacyPolicyUrl}>Privacy</FooterLink>
      {isAvailable && (
        <>
          <FooterSeparator />
          <FooterLink
            href={
              getBrowser() === 'Firefox'
                ? getStoreUrl()
                : `${getStoreUrl()}/reviews`
            }
          >
            Leave a review
          </FooterLink>
        </>
      )}
    </footer>
  );
};
