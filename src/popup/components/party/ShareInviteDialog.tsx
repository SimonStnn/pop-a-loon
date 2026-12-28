import { Check, Copy, Mail, MessageCircle, Send } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCopy } from '@/popup/hooks/useCopy';
import { buildPartyInviteText, buildShareLinks } from '@/popup/party';
import { getStoreUrl } from '@/utils';
import type { Party } from '@/const';

type ShareInviteDialogProps = {
  party: Party;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gets the focus back when the dialog closes. */
  returnFocus: React.RefObject<HTMLElement>;
};

/** The message itself, mounted only while the dialog is open. */
const Message = ({ party }: { party: Party }) => {
  const storeUrl = getStoreUrl();
  const [text, setText] = useState(() => buildPartyInviteText(party, storeUrl));
  const { status, copy } = useCopy();

  const links = buildShareLinks(text, storeUrl);
  const apps = [
    { name: 'WhatsApp', href: links.whatsapp, Icon: MessageCircle },
    { name: 'Telegram', href: links.telegram, Icon: Send },
    { name: 'Email', href: links.email, Icon: Mail },
  ];

  return (
    <div className="flex flex-col gap-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Invite message"
        className="h-32 w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      />
      <Button size="sm" className="gap-2" onClick={() => copy(text)}>
        {status === 'copied' ? <Check size={14} /> : <Copy size={14} />}
        <span aria-live="polite">
          {
            {
              idle: 'Copy message',
              copied: 'Copied, now paste it in a chat',
              failed: 'Try again',
            }[status]
          }
        </span>
      </Button>
      <div className="grid grid-cols-3 gap-2">
        {apps.map(({ name, href, Icon }) => (
          <Button
            key={name}
            asChild
            variant="outline"
            size="sm"
            className="gap-2 px-2"
          >
            <a href={href} target="_blank" rel="noreferrer noopener">
              <Icon size={14} />
              {name}
            </a>
          </Button>
        ))}
      </div>
    </div>
  );
};

/**
 * Puts an invite message ready to copy or to open in a chat app. No native
 * share sheet: popups close when they lose focus, which could take the share
 * sheet down with them.
 */
export default (props: ShareInviteDialogProps) => (
  <Dialog open={props.open} onOpenChange={props.onOpenChange}>
    <DialogContent onCloseAutoFocus={() => props.returnFocus.current?.focus()}>
      <DialogHeader>
        <DialogTitle>Invite friends</DialogTitle>
        <DialogDescription>
          Send this message to a friend. You can change it first.
        </DialogDescription>
      </DialogHeader>
      <Message party={props.party} />
    </DialogContent>
  </Dialog>
);
