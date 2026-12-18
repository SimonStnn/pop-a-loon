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
      variant="outline"
      size="xs"
      className="shrink-0 gap-1"
      onClick={onClick}
    >
      <Icon size={12} />
      <span aria-live="polite">{labels[status]}</span>
    </Button>
  );
};
