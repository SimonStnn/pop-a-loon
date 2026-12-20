import { Check, Swords } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import log from '@/managers/log';
import storage from '@/managers/storage';
import { buildChallengeText } from '@/popup/challenge';

// Long enough to read the explanation below the button.
const FEEDBACK_DURATION_MS = 8000;

type Status = 'idle' | 'copied' | 'failed';

const labels: Record<Status, string> = {
  idle: 'Challenge a friend',
  copied: 'Challenge copied',
  failed: 'Could not copy, try again',
};

type ChallengeLinkProps = {
  rank: number;
  monthly: boolean;
};

/**
 * Copies the challenge instead of opening the native share sheet: popups close
 * when they lose focus, which could take the share sheet down with them.
 */
export default ({ rank, monthly }: ChallengeLinkProps) => {
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = setTimeout(() => setStatus('idle'), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [status]);

  const onClick = async () => {
    try {
      const count = (await storage.sync.get('user')).count;
      await navigator.clipboard.writeText(
        buildChallengeText({ count, rank, monthly })
      );
      setStatus('copied');
    } catch (e) {
      log.error('Could not copy the challenge', e);
      setStatus('failed');
    }
  };

  const Icon = status === 'copied' ? Check : Swords;

  return (
    <span className="flex flex-col items-center" aria-live="polite">
      <Button
        type="button"
        variant="link"
        className="h-5 gap-1 p-0 text-xs font-normal text-muted-foreground hover:text-primary"
        title="Copies a message with your score and an install link, to send to a friend"
        onClick={onClick}
      >
        <Icon size={12} />
        <span>{labels[status]}</span>
      </Button>
      {status === 'copied' && (
        <span className="max-w-56 text-balance text-xs text-foreground">
          The message is on your clipboard. Paste it in a chat or email to a
          friend.
        </span>
      )}
    </span>
  );
};
