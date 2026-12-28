import { Check, Copy } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import log from '@/managers/log';
import { buildPartyInviteText } from '@/popup/party';
import { getStoreUrl } from '@/utils';
import type { Party } from '@/const';

const FEEDBACK_DURATION_MS = 3000;

type Status = 'idle' | 'copied' | 'failed';

const labels: Record<Status, string> = {
  idle: 'Copy invite',
  copied: 'Copied',
  failed: 'Try again',
};

/**
 * Item of the party menu. The menu stays open to show that it worked.
 *
 * Copies the invite instead of opening the native share sheet: popups close
 * when they lose focus, which could take the share sheet down with them.
 */
export default ({ party }: { party: Party }) => {
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = setTimeout(() => setStatus('idle'), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [status]);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(
        buildPartyInviteText(party, getStoreUrl())
      );
      setStatus('copied');
    } catch (e) {
      log.error('Could not copy the party invite', e);
      setStatus('failed');
    }
  };

  const Icon = status === 'copied' ? Check : Copy;

  return (
    <Button
      variant="ghost"
      size="xs"
      className="w-full justify-start gap-2 font-normal"
      onClick={onClick}
    >
      <Icon size={14} />
      <span aria-live="polite">{labels[status]}</span>
    </Button>
  );
};
