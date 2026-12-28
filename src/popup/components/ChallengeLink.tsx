import { Check, Swords } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import storage from '@/managers/storage';
import { buildChallengeText } from '@/popup/challenge';
import { useCopy } from '@/popup/hooks/useCopy';

// Long enough to read what to do next.
const FEEDBACK_DURATION_MS = 8000;

const labels = {
  idle: 'Challenge a friend',
  // One line: the leaderboard has no room for more without hiding the footer.
  copied: 'Copied! Now paste it to a friend',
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
  const { status, copy } = useCopy(FEEDBACK_DURATION_MS);

  const challengeText = async () => {
    const { count } = await storage.sync.get('user');
    return buildChallengeText({ count, rank, monthly });
  };

  const Icon = status === 'copied' ? Check : Swords;

  return (
    <span className="flex flex-col items-center" aria-live="polite">
      <Button
        type="button"
        variant="link"
        className="h-5 gap-1 p-0 text-xs font-normal text-muted-foreground hover:text-primary"
        title="Copies a message with your score and an install link, to send to a friend"
        onClick={() => copy(challengeText())}
      >
        <Icon size={12} />
        <span>{labels[status]}</span>
      </Button>
    </span>
  );
};
